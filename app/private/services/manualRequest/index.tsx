import {
  AddIconSvg,
  DeleteFileIconSvg,
  OutlineClock,
  OutlineDateCalendar,
} from 'assets/icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import { useForm } from 'react-hook-form';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import Button from 'ui/button';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import RHFTextArea from 'components/hook-form/RHFTextArea';
import { DocumentPickerAsset } from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { zodResolver } from '@hookform/resolvers/zod';
import RHFDateField from 'components/hook-form/RHFDateField';
import { useEffect, useState } from 'react';
import { Toast } from 'react-native-toast-notifications';
import { router, useLocalSearchParams } from 'expo-router';
import RenderFileIcon from 'ui/general/RenderFileIcon';
import useGetTaUser from 'hooks/useGetTAUser';
import { find } from 'lodash';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import mime from 'mime';
import {
  IAddManualFormType,
  ISubmitManualRequestType,
} from 'types & schemas/addManual/addManual.types';
import useTaReasons from 'hooks/useTaReasons';
import { addManualSchema } from 'types & schemas/addManual/addManual.schemas';
import { useTranslation } from 'react-i18next';
import ImageAndDocPicker from 'ui/general/ImageAndDocPicker';
import { ImagePickerAsset } from 'expo-image-picker';

type IFile = {
  base64: string;
  type: string;
  ext: string;
};

const defaultValues: IAddManualFormType = {
  entryDate: '',
  entryTime: '',
  reasonId: '',
  remarks: '',
};

const ManualRequest = () => {
  const { top, bottom } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [t] = useTranslation();
  const { data: prevData } = useLocalSearchParams();
  const { taUser } = useGetTaUser();
  const {
    taReasonDropdownList,
    taReasonList,
    isLoading: reasonLoading,
  } = useTaReasons();

  const [file, setFile] = useState<IFile | null>(null);

  const methods = useForm<IAddManualFormType>({
    resolver: zodResolver(addManualSchema),
    defaultValues,
  });

  const { handleSubmit, reset } = methods;

  useEffect(() => {
    if (!!prevData) {
      const newData = JSON.parse(
        prevData as string
      ) as Partial<IAddManualFormType>;
      if (!!newData) {
        reset({
          ...defaultValues,
          ...newData,
        });
      }
    }
  }, [prevData, defaultValues]);

  const { mutate: submitManualRequest, isPending: isLoading } = useMutation({
    mutationKey: ['ta/manualRequest/submit'],
    mutationFn: (body: ISubmitManualRequestType) =>
      axios.post(`/v1/ta/manualRequest/submit`, body),
    onSuccess: (res: AxiosApiResponse<boolean>) => {
      if (res.data.status) {
        reset(defaultValues);
        queryClient.invalidateQueries({
          queryKey: ['ta/user/fetchViolationList'],
        });
        queryClient.invalidateQueries({
          queryKey: ['ta/inbox', taUser?.taEmployeeId],
        });
        queryClient.refetchQueries({
          queryKey: ['ta/inbox/count', taUser?.taEmployeeId],
        });
        router.back();
        Toast.show(t('toast.manualRequest'), {
          type: 'success',
        });
      } else {
        Toast.show(res?.data?.error?.message_En ?? '', {
          type: 'error',
        });
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data?.error.message_Ar);
    },
  });

  const onSubmit = async (data: IAddManualFormType) => {
    const reason = find(taReasonList, { reasonCode: +data?.reasonId });

    if (!reason) {
      Toast.show(t('toast.noReason'), { type: 'error' });
      return;
    }

    const body: ISubmitManualRequestType = {
      attachmentInfo: !!file
        ? {
            attachmentContent: file?.base64 ?? '',
            attachmentExt: file?.ext ?? '',
          }
        : null,
      entryDate: data?.entryDate,
      entryTime: data?.entryTime,
      entryType: reason?.entryType,
      reasonId: +data?.reasonId,
      taEmployeeId: taUser?.taEmployeeId!,
      remarks: data?.remarks,
      taUserId: taUser?.id!,
    };

    submitManualRequest(body);
  };

  return (
    <YStack f={1} pt={top} bg='white'>
      <PrimaryHeader hasBackBtn title={t('services.ManualRequest')} />
      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <YStack px='$16' pt='$20' f={1}>
          <KeyboardAwareScrollView
            contentContainerStyle={{ flexGrow: 1, marginVertical: 3 }}
            showsVerticalScrollIndicator={false}
          >
            <RHFDateField
              name='entryDate'
              variant='medium'
              label={t('services.date')}
              placeholder={t('services.selectDate')}
              endIcon={<OutlineDateCalendar color='#00A2A0' />}
              LabelProps={{ color: '#7B7B7B' }}
              ContainerProps={{ mb: '$16' }}
              pickerProps={{
                maximumDate: new Date(),
              }}
            />
            <RHFSelectField
              isLoading={reasonLoading}
              name='reasonId'
              variant='medium'
              label={t('services.reason')}
              placeholder={t('common.pleaseSelect')}
              optionWindowTitle={t('services.selectReason')}
              options={taReasonDropdownList}
              LabelProps={{ color: '#7B7B7B' }}
              ContainerProps={{ mb: '$16' }}
            />
            <RHFDateField
              name='entryTime'
              mode='time'
              label={t('services.time')}
              variant='medium'
              placeholder={t('services.selectTime')}
              endIcon={<OutlineClock />}
              LabelProps={{ color: '#7B7B7B' }}
              ContainerProps={{ mb: '$16' }}
            />
            <RHFTextArea
              name='remarks'
              label={t('common.remarks')}
              LabelProps={{ color: '#7B7B7B' }}
              placeholder={t('common.writeHere')}
              ContainerProps={{ mb: '$16' }}
            />
            <XStack ai='center' gap='$10' mb='$16'>
              {file && file.base64 ? (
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
                  onSuccess={async (assets, variant) => {
                    const asset = assets[0];
                    if (!!asset) {
                      if (variant === 'image') {
                        const newAsset = asset as ImagePickerAsset;

                        const base64Data =
                          newAsset.type === 'image'
                            ? (newAsset.base64 as string)
                            : await FileSystem.readAsStringAsync(newAsset.uri, {
                                encoding: 'base64',
                              });

                        const fileType = mime.getType(
                          newAsset.fileName as string
                        ) as string;

                        setFile({
                          base64: base64Data,
                          type: fileType,
                          ext: `.${mime.getExtension(fileType)}`,
                        });
                      } else {
                        const newAsset = asset as DocumentPickerAsset;
                        const base64Data = await FileSystem.readAsStringAsync(
                          newAsset.uri,
                          {
                            encoding: FileSystem.EncodingType.Base64,
                          }
                        );
                        const fileType = mime.getType(
                          newAsset.name as string
                        ) as string;
                        setFile({
                          base64: base64Data,
                          type: fileType,
                          ext: `.${mime.getExtension(fileType)}`,
                        });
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
            <Button mb={bottom + 20} size='large' isLoading={isLoading}>
              {t('common.submit')}
            </Button>
          </FormSubmitter>
        </YStack>
      </FormProvider>
    </YStack>
  );
};

export default ManualRequest;
