import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image, XStack, YStack } from 'tamagui';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import { useForm } from 'react-hook-form';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import RHFTextArea from 'components/hook-form/RHFTextArea';
import Button from 'ui/button';
import Typography from 'ui/typography';
import { ImageBackground, Linking } from 'react-native';
import {
  AiIconSvg,
  CloseIconSvg,
  RasedCameraIconSvg,
  RedCrossIconSvg,
} from 'assets/icons';
import { router } from 'expo-router';
import BottomSheet from '@gorhom/bottom-sheet';
import { useRef, useState } from 'react';
import RasedSuccessSheet from 'ui/sheets/RasedSuccessSheet';
import { useTranslation } from 'react-i18next';
import i18n from 'utils/i18n';
import {
  IRasedFetchDistortionResponse,
  IRasedFormType,
} from 'types & schemas/rased/rased.types';
import { zodResolver } from '@hookform/resolvers/zod';
import { createRasedSchema } from 'types & schemas/rased/rased.schemas';
import useDistortionTypes from 'hooks/useDistortionTypes';
import useDistortionEntities from 'hooks/useDistortionEntities';
import IconButton from 'ui/general/IconButton';
import { reject } from 'lodash';
import CameraDialog from 'ui/dialogs/CameraDialog';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import * as Location from 'expo-location';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { Toast } from 'react-native-toast-notifications';
import { requestLocationPermission } from 'hooks/useUserLocation';
import useDialogState from 'states/dialog.state';
import AiFullScreenLoader from 'ui/general/AiFullScreenLoader';
import { StatusBar } from 'expo-status-bar';

const defaultValues: IRasedFormType = {
  entityId: '',
  typeId: '',
  remarks: '',
};

type IFileType = {
  uri: string;
  type: string;
  name: string;
};

const Rased = () => {
  const { top, bottom } = useSafeAreaInsets();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const [t] = useTranslation();

  const { setErrorDialog } = useDialogState();

  const [submitLoading, setSubmitLoading] = useState(false);
  const [nextLoading, setNextLoading] = useState(false);
  const [imagesUploaded, setImagesUploaded] = useState(false);
  const [photos, setPhotos] = useState<IFileType[]>([]);
  const [openCamera, setOpenCamera] = useState(false);
  const [aiEntity, setAiEntity] = useState<string>('');
  const [aiDistortion, setAiDistortion] = useState<string>('');

  const { distortionEntitiesList, isLoading: entitiesLoading } =
    useDistortionEntities();

  const methods = useForm<IRasedFormType>({
    resolver: zodResolver(createRasedSchema),
    defaultValues: defaultValues,
  });
  const { handleSubmit, watch, setValue, reset } = methods;
  const distId = watch('entityId');
  const distTypeId = watch('typeId');

  const { distortionTypesList, isLoading: typeLoading } = useDistortionTypes({
    distId,
  });

  const { mutate: submitRased, isPending: isLoading } = useMutation({
    mutationKey: ['rasid/submitRequest'],
    mutationFn: (body: any) =>
      axios.post(`/v1/rasid/submitRequest`, body, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }),
    onSuccess: (res: AxiosApiResponse<string>) => {
      if (res.data.result) {
        reset(defaultValues);
        bottomSheetRef.current?.expand();
      } else {
        Toast.show(res?.data?.error?.message_En ?? '', {
          type: 'error',
        });
      }
    },
  });

  const { mutate: fetchDistortion, isPending: aiLoading } = useMutation({
    mutationKey: ['rasid/fetchDisortions'],
    mutationFn: (body: any) =>
      axios.post(`/v1/rasid/fetchDisortions`, body, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }),
    onSuccess: (res: AxiosApiResponse<IRasedFetchDistortionResponse>) => {
      if (res.data.status) {
        reset({
          entityId: `${res.data.result?.entityId ?? ''}`,
          typeId: `${res.data.result?.distortionTypeId ?? ''}`,
          remarks: '',
        });
        setAiEntity(`${res.data.result?.entityId ?? ''}`);
        setAiDistortion(`${res.data.result?.distortionTypeId ?? ''}`);

        Toast.show(t('toast.distortionDetected'), {
          type: 'success',
        });
      } else {
        // Toast.show(t('toast.distortionFailed'), {
        //   type: 'error',
        // });
      }
    },
    onError: () => {
      // Toast.show(t('toast.distortionFailed'), {
      //   type: 'error',
      // });
    },
    onSettled: () => {
      setImagesUploaded(true);
    },
  });

  const onSubmit = async (data: IRasedFormType) => {
    setSubmitLoading(true);
    try {
      const permissionStatus = await requestLocationPermission();
      if (permissionStatus !== Location.PermissionStatus.GRANTED) {
        setErrorDialog({
          open: true,
          message: t('message.allowLocationPermission'),
          btnText: t('hive.requestPermission'),
          retryFunc: () => {
            Linking.openSettings();
          },
        });
        return;
      }
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const formData = new FormData();
      formData?.append(
        'data',
        JSON.stringify({
          entityId: data?.entityId,
          typeId: data?.typeId,
          remarks: data?.remarks,
          longitude: location.coords.longitude,
          latitude: location.coords.latitude,
        })
      );
      photos?.forEach(val => {
        formData.append('attachments', val as any);
      });
      submitRased(formData);
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <YStack bg='white' f={1}>
      <StatusBar translucent animated style='inverted' />
      <YStack h={top + 130} pos='relative'>
        <ImageBackground
          source={require('assets/images/rased-img.png')}
          style={{
            flex: 1,
            width: '100%',
            height: '100%',
          }}
        >
          <XStack mt={top + 10} pb='$20' px='$16' w='100%'>
            <XStack ai={'center'} w={'55%'} jc={'space-between'}>
              <XStack
                w='$40'
                h='$40'
                onPress={() => router.back()}
                scaleX={i18n.language === 'ar' ? -1 : 1}
              >
                <CloseIconSvg />
              </XStack>
              <Typography size='$18' medium color={'#FFFFFF'}>
                {t('hive.rased')}
              </Typography>
            </XStack>
          </XStack>
          <XStack px='$16'>
            <Typography size='$14' col='#fff'>
              {t('hive.rasedDescription')}
            </Typography>
          </XStack>
        </ImageBackground>
      </YStack>
      {imagesUploaded ? (
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: bottom }}
        >
          <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
            <YStack mt='$24' flexGrow={1} px='$16'>
              <YStack flexGrow={1}>
                <XStack ai='flex-start'>
                  <Typography
                    size='$16'
                    medium
                    mb='$8'
                    fontSize='$14'
                    col='#7B7B7B'
                  >
                    {t('hive.organizations')}
                  </Typography>
                  {!!distId && distId === aiEntity ? <AiIconSvg /> : null}
                </XStack>
                <RHFSelectField
                  name='entityId'
                  placeholder={t('hive.selectOrganizations')}
                  optionWindowTitle={t('hive.selectOrganizations')}
                  options={distortionEntitiesList}
                  isLoading={entitiesLoading}
                  onChange={() => {
                    setValue('typeId', '', { shouldDirty: true });
                  }}
                  ContainerProps={{ mb: '$15' }}
                  LabelProps={{
                    fontSize: '$14',
                    col: '#7B7B7B',
                  }}
                />
                <XStack ai='flex-start'>
                  <Typography
                    size='$16'
                    medium
                    mb='$8'
                    fontSize='$14'
                    col='#7B7B7B'
                  >
                    {t('hive.distortionType')}
                  </Typography>
                  {!!distTypeId && distTypeId === aiDistortion ? (
                    <AiIconSvg />
                  ) : null}
                </XStack>
                <RHFSelectField
                  name='typeId'
                  placeholder={t('hive.selectDistortion')}
                  optionWindowTitle={t('hive.selectDistortion')}
                  options={distortionTypesList}
                  isLoading={typeLoading}
                  ContainerProps={{ mb: '$15' }}
                  LabelProps={{
                    fontSize: '$14',
                    col: '#7B7B7B',
                  }}
                />
                <RHFTextArea
                  name='remarks'
                  label={t('hive.description')}
                  placeholder={t('hive.violationDetails')}
                  ContainerProps={{ mb: '$15' }}
                  numberOfLines={5}
                  LabelProps={{
                    fontSize: '$14',
                    col: '#7B7B7B',
                  }}
                />
                <YStack gap='$7'>
                  <Typography size='$14' color='#000'>
                    {t('hive.addPhoto')}
                  </Typography>
                  <XStack ai='center' flexWrap='wrap'>
                    <XStack
                      w='33.3%'
                      p='$4'
                      onPress={() => setOpenCamera(true)}
                      disabled={photos?.length === 3}
                    >
                      <XStack
                        h='$99'
                        w='100%'
                        ai='center'
                        jc='center'
                        bg='#f5f5f5'
                        br='$2'
                      >
                        <RasedCameraIconSvg />
                      </XStack>
                    </XStack>
                    {photos?.map((val, idx) => (
                      <XStack key={val.uri} w='33.3%' p='$4'>
                        <XStack w='100%' h='$99' pos='relative'>
                          <IconButton
                            size='xSmall'
                            icon={RedCrossIconSvg}
                            pos='absolute'
                            r='$4'
                            t='$4'
                            bg='#fff'
                            bw='unset'
                            zi='$2'
                            rounded
                            w='$19'
                            h='$19'
                            onPress={() => {
                              setPhotos(reject(photos, (v, i) => i === idx));
                            }}
                          />
                          <Image
                            source={{ uri: val.uri }}
                            h='100%'
                            w='100%'
                            br='$2'
                          />
                        </XStack>
                      </XStack>
                    ))}
                  </XStack>
                </YStack>
              </YStack>
              <YStack>
                <FormSubmitter>
                  <Button
                    disabled={!photos?.length}
                    isLoading={submitLoading || isLoading}
                  >
                    {t('common.submit')}
                  </Button>
                </FormSubmitter>
              </YStack>
            </YStack>
          </FormProvider>
        </KeyboardAwareScrollView>
      ) : (
        <YStack f={1} px='$16' mt='$24' pb={bottom}>
          <YStack flexGrow={1} gap='$7'>
            <Typography size='$14' color='#000'>
              {t('hive.addPhoto')}
            </Typography>
            <XStack ai='center' flexWrap='wrap'>
              <XStack
                w='50%'
                p='$8'
                onPress={() => setOpenCamera(true)}
                disabled={photos?.length === 3}
                display={photos?.length === 3 ? 'none' : 'flex'}
              >
                <XStack
                  h='$163'
                  w='100%'
                  ai='center'
                  jc='center'
                  bg='#f5f5f5'
                  br='$2'
                >
                  <RasedCameraIconSvg />
                </XStack>
              </XStack>
              {photos?.map((val, idx) => (
                <XStack key={val.uri} w='50%' p='$8'>
                  <XStack w='100%' h='$163' pos='relative'>
                    <IconButton
                      size='xSmall'
                      icon={RedCrossIconSvg}
                      pos='absolute'
                      r='$8'
                      t='$8'
                      bg='#fff'
                      bw='unset'
                      zi='$2'
                      rounded
                      w='$20'
                      h='$20'
                      onPress={() => {
                        setPhotos(reject(photos, (v, i) => i === idx));
                      }}
                    />
                    <Image
                      source={{ uri: val.uri }}
                      h='100%'
                      w='100%'
                      br='$2'
                    />
                  </XStack>
                </XStack>
              ))}
            </XStack>
          </YStack>
          <Button
            disabled={!photos?.length}
            isLoading={aiLoading}
            onPress={async () => {
              setNextLoading(true);
              try {
                const permissionStatus = await requestLocationPermission();
                if (permissionStatus !== Location.PermissionStatus.GRANTED) {
                  setErrorDialog({
                    open: true,
                    message: t('message.allowLocationPermission'),
                    btnText: t('hive.requestPermission'),
                    retryFunc: () => {
                      Linking.openSettings();
                    },
                  });
                  return;
                }
                const location = await Location.getCurrentPositionAsync({
                  accuracy: Location.Accuracy.Balanced,
                });
                const formData = new FormData();
                formData?.append(
                  'data',
                  JSON.stringify({
                    longitude: location.coords.longitude,
                    latitude: location.coords.latitude,
                  })
                );
                photos?.forEach(val => {
                  formData.append('attachments', val as any);
                });

                fetchDistortion(formData);
              } finally {
                setNextLoading(false);
              }
            }}
          >
            {t('common.next')}
          </Button>
        </YStack>
      )}
      <CameraDialog
        open={openCamera}
        isVideoAllowed={false}
        handleClose={() => setOpenCamera(false)}
        handleSaveMedia={val => {
          setPhotos([...photos, val]);
        }}
      />
      <AiFullScreenLoader isLoading={aiLoading || nextLoading} />
      <RasedSuccessSheet bottomSheetRef={bottomSheetRef} />
    </YStack>
  );
};

export default Rased;
