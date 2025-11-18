import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image, XStack, YStack } from 'tamagui';
import { useCallback, useMemo, useState } from 'react';
import Typography from 'ui/typography';
import {
  CameraIconSvg,
  CreateImageCrossSVG,
  CreateImagePickerSVG,
  CreateSmallCloseSVG,
  CreateVideoPlayerIconSVG,
  GlobeSvgIcon,
} from 'assets/icons';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import Button from 'ui/button';
import * as ImagePicker from 'expo-image-picker';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { I18nManager, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import { router, useLocalSearchParams } from 'expo-router';
import { useForm } from 'react-hook-form';
import mime from 'mime';
import { zodResolver } from '@hookform/resolvers/zod';
import Video from 'react-native-video';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import {
  AddHiveAttachmentType,
  IHiveSaveType,
  HiveSaveResponseType,
} from 'types & schemas/hive/hive.types';
import { createHiveFormSchema } from 'types & schemas/hive/hive.schemas';
import RHFTextfield from 'components/hook-form/RHFTextfield';
import RHFMentionField from 'components/hook-form/RHFMentionField';
import Switch from 'ui/forms/Switch';
import CameraDialog from 'ui/dialogs/CameraDialog';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
  ICameraMediaType,
} from 'types & schemas/common.types';
import axios from 'axios';
import { Toast } from 'react-native-toast-notifications';
import { disableAutoTranslatorHeaders } from 'utils/axiosInterceptor.utils';
import { debounce } from 'lodash';
import { ScrollView } from 'react-native-gesture-handler';
import useEffectOnce from 'hooks/useEffectOnce';

type IParamsType = {
  type: '1' | '2';
};

const defaultValues: IHiveSaveType = {
  detailAr: '',
  detailEn: '',
  organizations: [],
  titleAr: 'ذا هايف',
  titleEn: 'Hive',
  type: 1,
  expiryTime: '24',
};

const CreateHive = () => {
  const queryClient = useQueryClient();
  const { top } = useSafeAreaInsets();
  const [t] = useTranslation();
  const { type } = useLocalSearchParams<IParamsType>();

  const [selectedItems, setSelectedItems] = useState<ICameraMediaType[]>([]);
  const [openCamera, setOpenCamera] = useState(false);
  const [useBothLanguages, setUseBothLanguages] = useState(false);
  const [showEnSuggestions, setShowEnSuggestions] = useState(false);
  const [showArSuggestions, setShowArSuggestions] = useState(false);
  const [searchEnValue, setSearchEnValue] = useState('');
  const [searchArValue, setSearchArValue] = useState('');

  const methods = useForm<IHiveSaveType>({
    resolver: zodResolver(createHiveFormSchema),
    defaultValues,
  });

  const { handleSubmit, watch, setValue } = methods;

  const totalFilesLength = selectedItems?.length;

  useEffectOnce(() => {
    setUseBothLanguages(true);
  });

  const pickGallery = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: false,
      quality: 1,
      allowsMultipleSelection: true,
      base64: true,
    });

    if (!result.canceled && result?.assets?.length > 0) {
      const newItems = result?.assets?.map(val => ({
        sourceType: val.type,
        uri: val.uri,
        type: mime.getType(val?.fileName as string) as string,
        name: val.fileName as string,
      }));
      setSelectedItems([...selectedItems, ...newItems]);
    }
  };

  const removeImageByIndex = (index: number) => {
    const newImages = [...selectedItems];
    newImages.splice(index, 1);
    setSelectedItems(newImages);
  };

  const { data: storyTitles = [] } = useQuery({
    queryKey: ['hive/story/titles'],
    queryFn: async () =>
      axios.get(`/v1/hive/story/titles`, disableAutoTranslatorHeaders),
    select: (res: AxiosApiResponse<{ titleEn: string; titleAr: string }[]>) =>
      res?.data?.result ?? [],
    enabled: type === '2',
  });

  const filteredEnSuggestions = useMemo(() => {
    if (!searchEnValue) return [];
    return storyTitles
      ?.filter(item =>
        item.titleEn.toLowerCase().includes(searchEnValue.toLowerCase())
      )
      .slice(0, 10);
  }, [searchEnValue, storyTitles]);

  const filteredArSuggestions = useMemo(() => {
    if (!searchArValue) return [];
    return storyTitles
      ?.filter(item => item.titleAr.includes(searchArValue))
      .slice(0, 5);
  }, [searchArValue, storyTitles]);

  const debouncedEnSearch = useCallback(
    debounce(value => {
      setSearchEnValue(value);
      setShowEnSuggestions(!!value);
    }, 300),
    []
  );

  const debouncedArSearch = useCallback(
    debounce(value => {
      setSearchArValue(value);
      setShowArSuggestions(!!value);
    }, 300),
    []
  );

  const { mutateAsync: uploadAttachment, isPending: attachmentLoading } =
    useMutation({
      mutationKey: ['hive/attachment/upload'],
      mutationFn: (body: AddHiveAttachmentType) =>
        axios.post(
          `/v1/hive/attachment/upload?hiveId=${body?.hiveId}`,
          body.file,
          {
            headers: {
              'content-type': 'multipart/form-data',
            },
          }
        ),
      onSuccess: (res: AxiosApiResponse<unknown>) => {
        if (!res.data.status) {
          Toast.show(res?.data?.error?.message_En ?? '', {
            type: 'error',
          });
        }
      },
      onError: (err: AxiosErrorResponse) => {
        console.log('error-->', err);
      },
      retry: 2,
    });

  const { mutate: createStory, isPending } = useMutation({
    mutationKey: ['hive/saveOrUpdate'],
    mutationFn: (body: IHiveSaveType) =>
      axios.post('/v1/hive/saveOrUpdate', body),
    onSuccess: async (res: AxiosApiResponse<HiveSaveResponseType>) => {
      if (res?.data?.status) {
        var formData = new FormData();
        selectedItems?.forEach(val => {
          formData.append('file', val as any);
        });

        await uploadAttachment({
          hiveId: res.data?.result?.hiveId,
          file: formData,
        });
        queryClient.invalidateQueries({
          queryKey: ['hive/story/list'],
        });
        queryClient.invalidateQueries({
          queryKey: ['hive/post/list'],
        });
        setSelectedItems([]);
        router.back();
      } else {
        Toast.show(res?.data?.error?.message_En ?? '', {
          type: 'error',
        });
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data);
    },
  });

  const onSubmit = async (data: IHiveSaveType) => {
    createStory({
      detailAr: data?.detailAr,
      detailEn: data?.detailEn,
      organizations: [],
      titleAr: data?.titleAr,
      titleEn: data?.titleEn,
      expiryTime: type === '2' ? data?.expiryTime : undefined,
      type: +type,
    });
  };

  const shouldShowEnglish = useBothLanguages || !I18nManager.isRTL;
  const shouldShowArabic = useBothLanguages || I18nManager.isRTL;

  return (
    <YStack f={1} pt={top} bg='white'>
      <XStack
        py='$11'
        jc='space-between'
        px='$16'
        ai='center'
        bbw='$1'
        bbc='#E9ECEF'
      >
        <Typography size='$18' fontWeight='600' color='#172B4D'>
          {type === '1' ? t('hive.newPost') : t('hive.newStory')}
        </Typography>
        <XStack>
          <XStack
            bg='#E9ECEF'
            jc='center'
            ai='center'
            br='$2'
            w='$30'
            h='$30'
            onPress={() => router.back()}
          >
            <CreateSmallCloseSVG />
          </XStack>
        </XStack>
      </XStack>
      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <KeyboardAwareScrollView
          nestedScrollEnabled
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'space-between',
            paddingBottom: 60,
          }}
        >
          <YStack pt='$16' px='$16'>
            <XStack
              bg='white'
              br='$3'
              mb='$16'
              px='$16'
              py='$14'
              gap='$10'
              ai='center'
              jc='space-between'
              shadowColor='#000'
              shadowOpacity={0.2}
              shadowRadius='$2'
              shadowOffset={{
                width: '$0',
                height: '$0',
              }}
              elevation={Platform.OS === 'android' ? 5 : 0}
            >
              <XStack gap='$12' ai='center' f={1}>
                <GlobeSvgIcon color='#00A2A0' />
                <Typography size='$16' medium col='#000'>
                  {t('hive.useBothLanguage')}
                </Typography>
              </XStack>
              <Switch
                size='$25'
                $lgMobiles={{ size: '$30' }}
                checked={useBothLanguages}
                onCheckedChange={val => {
                  const enDescription = watch('detailEn');
                  if (!!enDescription) {
                    setValue('detailAr', enDescription, {
                      shouldDirty: true,
                    });
                  }
                  setUseBothLanguages(val);
                }}
              />
            </XStack>
            {type === '2' ? (
              <RHFTextfield
                LabelProps={{
                  fontSize: '$14',
                  color: '#7B7B7B',
                }}
                name='expiryTime'
                label={t('hive.timeDuration')}
                placeholder='24'
                disableDecimalNumbers
                keyboardType='number-pad'
                EndIconContainerProps={{
                  w: '$70',
                  bg: '#E8E8E8',
                  btrr: '$3',
                  bbrr: '$3',
                }}
                endIcon={
                  <XStack f={1} ai='center' jc='center'>
                    <Typography size='$14' medium col='#000'>
                      {t('services.hours')}
                    </Typography>
                  </XStack>
                }
                ContainerProps={{ mb: '$16' }}
              />
            ) : null}
            <YStack mb='$16' w='100%'>
              <RHFTextfield
                LabelProps={{
                  fontSize: '$14',
                  color: '#7B7B7B',
                }}
                name='titleEn'
                label={t('hive.headingEn')}
                placeholder='Heading here'
                onChangeText={val => {
                  debouncedEnSearch(val);
                  // if (!useBothLanguages) {
                  //   setValue('titleAr', val, { shouldDirty: true });
                  // }
                }}
              />
              {type === '2' &&
                showEnSuggestions &&
                filteredEnSuggestions?.length > 0 && (
                  <YStack
                    w='100%'
                    pt='$20'
                    pb='$10'
                    bw='$1'
                    mt='$6'
                    boc='#E8E8E8'
                    br='$3'
                    bg='#fff'
                    shadowColor='#000'
                    shadowOpacity={0.2}
                    shadowRadius='$2'
                    shadowOffset={{
                      width: '$0',
                      height: '$0',
                    }}
                    elevation={Platform.OS === 'android' ? 5 : 0}
                  >
                    <Typography px='$12' size='$14' col='#000000' mb='$10'>
                      {t('hive.suggestions')}
                    </Typography>
                    <YStack w='100%' mah='$200'>
                      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                        {filteredEnSuggestions?.map(val => (
                          <XStack
                            key={val.titleEn}
                            f={1}
                            py='$8'
                            px='$12'
                            onPress={() => {
                              setShowEnSuggestions(false);
                              setValue('titleEn', val.titleEn, {
                                shouldDirty: true,
                              });
                              setValue('titleAr', val.titleAr, {
                                shouldDirty: true,
                              });
                            }}
                          >
                            <Typography size='$14' col='#000000'>
                              {val?.titleEn}
                            </Typography>
                          </XStack>
                        ))}
                      </ScrollView>
                    </YStack>
                  </YStack>
                )}
            </YStack>
            <YStack mb='$16' w='100%'>
              <RHFTextfield
                LabelProps={{
                  fontSize: '$14',
                  color: '#7B7B7B',
                }}
                name='titleAr'
                label={t('hive.headingAr')}
                placeholder='العنوان هنا'
                onChangeText={val => {
                  debouncedArSearch(val);
                  // if (!useBothLanguages) {
                  //   setValue('titleEn', val, { shouldDirty: true });
                  // }
                }}
              />
              {type === '2' &&
                showArSuggestions &&
                filteredArSuggestions?.length > 0 && (
                  <YStack
                    w='100%'
                    pt='$20'
                    pb='$10'
                    bw='$1'
                    mt='$6'
                    boc='#E8E8E8'
                    br='$3'
                    bg='#fff'
                    shadowColor='#000'
                    shadowOpacity={0.2}
                    shadowRadius='$2'
                    shadowOffset={{
                      width: '$0',
                      height: '$0',
                    }}
                    elevation={Platform.OS === 'android' ? 5 : 0}
                  >
                    <Typography px='$12' size='$14' col='#000000' mb='$10'>
                      {t('hive.suggestions')}
                    </Typography>
                    <YStack w='100%' mah='$200'>
                      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                        {filteredArSuggestions?.map(val => (
                          <XStack
                            key={val.titleEn}
                            f={1}
                            py='$8'
                            px='$12'
                            onPress={() => {
                              setShowArSuggestions(false);
                              setValue('titleEn', val.titleEn, {
                                shouldDirty: true,
                              });
                              setValue('titleAr', val.titleAr, {
                                shouldDirty: true,
                              });
                            }}
                          >
                            <Typography size='$14' col='#000000'>
                              {val?.titleAr}
                            </Typography>
                          </XStack>
                        ))}
                      </ScrollView>
                    </YStack>
                  </YStack>
                )}
            </YStack>
            {shouldShowEnglish && (
              <RHFMentionField
                LabelProps={{
                  fontSize: '$14',
                  color: '#7B7B7B',
                }}
                name='detailEn'
                label={t('hive.descriptionEn')}
                ContainerProps={{ mb: '$16' }}
                onChange={val => {
                  if (!useBothLanguages) {
                    setValue('detailAr', val, { shouldDirty: true });
                  }
                }}
              />
            )}

            {shouldShowArabic && (
              <RHFMentionField
                LabelProps={{
                  fontSize: '$14',
                  color: '#7B7B7B',
                }}
                name='detailAr'
                label={t('hive.descriptionAr')}
                ContainerProps={{ mb: '$16' }}
                onChange={val => {
                  if (!useBothLanguages) {
                    setValue('detailEn', val, { shouldDirty: true });
                  }
                }}
              />
            )}
          </YStack>
          <YStack p='$18'>
            {!!totalFilesLength && (
              <XStack mah='$324' f={1} flexWrap='wrap'>
                {selectedItems.slice(0, 4).map((item, index) => (
                  <YStack
                    key={item.uri}
                    h={totalFilesLength > 1 ? '$162' : '$324'}
                    w={totalFilesLength > 1 ? '50%' : '100%'}
                    p='$2'
                    overflow='hidden'
                  >
                    {item?.sourceType === 'video' ? (
                      <Video
                        disableFocus={true}
                        source={{
                          uri: item?.uri,
                          startPosition: 0,
                          isAsset: true,
                        }}
                        style={{
                          width: '100%',
                          height: '100%',
                        }}
                        resizeMode='contain'
                        controls={true}
                        playInBackground={false}
                        paused={true}
                      />
                    ) : (
                      <Image
                        br='$3'
                        f={1}
                        objectFit='contain'
                        resizeMethod='auto'
                        resizeMode='contain'
                        source={{ uri: item.uri }}
                      />
                    )}

                    {index === 3 && totalFilesLength > 4 ? null : (
                      <XStack
                        onPress={() => removeImageByIndex(index)}
                        bg='$gray/800'
                        br='$13'
                        p='$6'
                        pos='absolute'
                        r='$16'
                        t='$16'
                      >
                        <CreateImageCrossSVG />
                      </XStack>
                    )}
                    {totalFilesLength > 4 && index === 3 && (
                      <YStack
                        jc='center'
                        ai='center'
                        m='$2'
                        br='$3'
                        fullscreen
                        bg='#0000007f'
                      >
                        <Typography ta='center' size='$31' col='white' semiBold>
                          +{totalFilesLength - 4}
                        </Typography>
                      </YStack>
                    )}
                    {item.type === 'video' && (
                      <YStack fullscreen jc='center' ai='center'>
                        <CreateVideoPlayerIconSVG />
                      </YStack>
                    )}
                  </YStack>
                ))}
              </XStack>
            )}
            <XStack gap='$4' py='$16'>
              <XStack
                onPress={() => setOpenCamera(true)}
                f={1}
                bw='$1'
                py='$8'
                boc={totalFilesLength ? '#242535' : '#DBD8DB'}
                jc='center'
                ai='center'
                br='$13'
              >
                <CameraIconSvg />
              </XStack>
              <XStack
                onPress={pickGallery}
                f={1}
                bw='$1'
                py='$8'
                boc={totalFilesLength ? '#242535' : '#DBD8DB'}
                jc='center'
                ai='center'
                br='$13'
              >
                <CreateImagePickerSVG />
              </XStack>
            </XStack>
            <FormSubmitter>
              <Button
                isLoading={isPending || attachmentLoading}
                disabled={!selectedItems?.length}
              >
                {t('hive.postBtn')}
              </Button>
            </FormSubmitter>
          </YStack>
        </KeyboardAwareScrollView>
      </FormProvider>
      <CameraDialog
        open={openCamera}
        isVideoAllowed={true}
        handleClose={() => setOpenCamera(false)}
        handleSaveMedia={val => {
          setSelectedItems([...selectedItems, val]);
        }}
      />
    </YStack>
  );
};

export default CreateHive;
