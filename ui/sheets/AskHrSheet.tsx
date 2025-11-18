import { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import BottomSheet from '@gorhom/bottom-sheet';
import {
  AddIconSvg,
  DeleteFileIconSvg,
  HeadphoneIconSvg,
  XCloseIconSvg,
} from 'assets/icons';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import { FC, RefObject, useState } from 'react';
import { useForm } from 'react-hook-form';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Portal, XStack, YStack } from 'tamagui';
import Button from 'ui/button';
import Typography from 'ui/typography';
import { zodResolver } from '@hookform/resolvers/zod';
import { find } from 'lodash';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { Toast } from 'react-native-toast-notifications';
import RenderFileIcon from 'ui/general/RenderFileIcon';
import RHFBottomSheetTextArea from 'components/hook-form/RHFBottomsheetTextArea';
import { Keyboard } from 'react-native';
import mime from 'mime';
import { useTranslation } from 'react-i18next';
import IconButton from 'ui/general/IconButton';
import ImageAndDocPicker from 'ui/general/ImageAndDocPicker';
import { ImagePickerAsset } from 'expo-image-picker';
import { DocumentPickerAsset } from 'expo-document-picker';
import useAskHrSections from 'hooks/useAskHrSections';
import { askHrFormSchema } from 'types & schemas/askHr/askHr.schemas';
import { IAskHrFormType } from 'types & schemas/askHr/askHr.types';
import useAskHrInquiries from 'hooks/useAskHrInquires';
import useGlobalState from 'states/global.state';
import useAskHrRequestTypes from 'hooks/useAskHrRequestTypes';
import RHFTextfield from 'components/hook-form/RHFTextfield';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
};

type IFile = {
  uri: string;
  type: string;
  name: string;
};

const defaultValues: IAskHrFormType = {
  expectedSection: '',
  inquiry: '',
  inquiryType: '',
  requestType: '',
  otherInquiryType: '',
};

const AskHRSheet: FC<IPropsType> = ({ bottomSheetRef }) => {
  const { bottom } = useSafeAreaInsets();
  const { user } = useGlobalState();
  const { sectionsList, isLoading: sectionLoading } = useAskHrSections();

  const [file, setFile] = useState<IFile | null>(null);
  const [t] = useTranslation();

  const schema = askHrFormSchema(user?.organization?.orgId as number);

  const methods = useForm<IAskHrFormType>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const { handleSubmit, watch, reset } = methods;

  const sectionId = watch('expectedSection');
  const inquiryType = watch('inquiryType');

  const { inquiriesList, isLoading: inquiryLoading } = useAskHrInquiries({
    sectionId,
  });

  const { requestTypesList, isLoading: typesLoading } = useAskHrRequestTypes({
    orgId: user?.organization?.orgId,
  });

  const selectedInquiry = find(inquiriesList, { value: inquiryType })?.label;

  const showInquiryField =
    selectedInquiry === 'Others' || selectedInquiry === 'أخرى';

  const { mutate: submitAskHr, isPending: isLoading } = useMutation({
    mutationKey: ['askhr/submitRequest'],
    mutationFn: (body: any) =>
      axios.post(`/v1/askhr/submitRequest`, body, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }),
    onSuccess: (res: AxiosApiResponse<string>) => {
      if (res.data.result) {
        reset(defaultValues);
        bottomSheetRef.current?.close();
        Toast.show(`${t('toast.askHrRequest')}${res?.data?.result}`, {
          type: 'success',
        });
      } else {
        bottomSheetRef.current?.close();
        Toast.show(res?.data?.error?.message_En ?? '', {
          type: 'error',
        });
      }
    },
    onError: (err: AxiosErrorResponse) => {
      bottomSheetRef.current?.close();
      console.log('error-->', err?.response?.data?.error.message_Ar);
    },
  });

  const onSubmit = async (data: IAskHrFormType) => {
    const formData = new FormData();
    formData.append('data', JSON.stringify(data));
    if (!!file) {
      formData?.append('file', file as any);
    }
    submitAskHr(formData);
    Keyboard.dismiss();
  };

  return (
    <Portal zIndex='$1'>
      <BottomSheet
        keyboardBlurBehavior='restore'
        android_keyboardInputMode='adjustResize'
        handleIndicatorStyle={{
          width: 100,
          height: 4,
          backgroundColor: '#E3E3E3',
        }}
        enableContentPanningGesture={false}
        backdropComponent={dropProps => (
          <BottomSheetBackdrop
            {...dropProps}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
            onPress={() => requestAnimationFrame(() => Keyboard.dismiss())}
          />
        )}
        index={-1}
        containerStyle={{
          borderRadius: 0,
        }}
        ref={bottomSheetRef}
        snapPoints={['85%']}
        enablePanDownToClose={true}
        onChange={() => {
          reset(defaultValues);
          setFile(null);
        }}
      >
        <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
          <YStack
            pt='$5'
            paddingEnd='$16'
            paddingStart='$16'
            $lgMobiles={{ p: '$16' }}
            pb={bottom}
            f={1}
          >
            <XStack ai='center' jc='space-between' gap='$20'>
              <XStack ai='center' gap='$10'>
                <HeadphoneIconSvg />
                <Typography size='$16' semiBold>
                  {t('home.askHr')}
                </Typography>
              </XStack>
              <IconButton
                icon={XCloseIconSvg}
                onPress={() => {
                  reset(defaultValues);
                  setFile(null);
                  bottomSheetRef.current?.close();
                }}
              />
            </XStack>
            <KeyboardAwareScrollView
              showsVerticalScrollIndicator={false}
              automaticallyAdjustKeyboardInsets
              contentContainerStyle={{ flexGrow: 1, marginTop: 18 }}
            >
              <RHFSelectField
                name='expectedSection'
                label={t('home.expectedSection')}
                placeholder={t('common.pleaseSelect')}
                optionWindowTitle={t('home.selectExpectedSection')}
                options={sectionsList}
                isLoading={sectionLoading}
                ContainerProps={{ mb: '$16' }}
              />
              <RHFSelectField
                name='inquiryType'
                label={t('home.inquiriesType')}
                placeholder={t('common.pleaseSelect')}
                optionWindowTitle={t('home.selectInquiriesType')}
                options={inquiriesList}
                isLoading={inquiryLoading}
                ContainerProps={{ mb: '$16' }}
              />
              {showInquiryField && (
                <RHFTextfield
                  name='otherInquiryType'
                  label={t('home.otherInquiryType')}
                  placeholder={t('home.writeHere')}
                  ContainerProps={{ mb: '$16' }}
                />
              )}
              {user?.organization?.orgId === 5 ||
              user?.organization?.orgId === 4 ? (
                <RHFSelectField
                  name='requestType'
                  label={t('home.requestType')}
                  placeholder={t('common.pleaseSelect')}
                  optionWindowTitle={t('home.selectRequestType')}
                  options={requestTypesList}
                  isLoading={typesLoading}
                  ContainerProps={{ mb: '$16' }}
                />
              ) : null}
              <RHFBottomSheetTextArea
                name='inquiry'
                label={t('home.inquiry')}
                placeholder={t('home.writeHere')}
                ContainerProps={{ mb: '$16' }}
              />
              <XStack ai='center' gap='$10' mb='$25' $lgMobiles={{ mb: '$16' }}>
                {file && file.name ? (
                  <XStack
                    position='relative'
                    h='$64'
                    w='$64'
                    ai='center'
                    jc='center'
                    bg='#F7F7F7'
                    br='$2'
                  >
                    <XStack
                      pos='absolute'
                      top='$-4'
                      r='$-4'
                      onPress={() => setFile(null)}
                    >
                      <DeleteFileIconSvg />
                    </XStack>
                    <RenderFileIcon fileType={file.type} />
                  </XStack>
                ) : (
                  <ImageAndDocPicker
                    onSuccess={(assets, variant) => {
                      const asset = assets[0];

                      if (!!asset) {
                        if (variant === 'image') {
                          const newAsset = asset as ImagePickerAsset;
                          const newFile = {
                            uri: newAsset.uri as string,
                            type: mime.getType(
                              newAsset?.fileName as string
                            ) as string,
                            name: newAsset?.fileName as string,
                          };

                          setFile(newFile);
                        } else {
                          const newAsset = asset as DocumentPickerAsset;
                          const newFile = {
                            uri: newAsset.uri as string,
                            type: mime.getType(
                              newAsset?.name as string
                            ) as string,
                            name: newAsset.name as string,
                          };
                          setFile(newFile);
                        }
                      }
                    }}
                  >
                    <XStack
                      h='$64'
                      w='$64'
                      ai='center'
                      jc='center'
                      bg='#F7F7F7'
                      br='$2'
                    >
                      <AddIconSvg />
                    </XStack>
                  </ImageAndDocPicker>
                )}
              </XStack>
            </KeyboardAwareScrollView>
            <FormSubmitter>
              <Button mb='$8' isLoading={isLoading}>
                {t('common.submit')}
              </Button>
            </FormSubmitter>
          </YStack>
        </FormProvider>
      </BottomSheet>
    </Portal>
  );
};

export default AskHRSheet;
