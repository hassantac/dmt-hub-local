import {
  AddIconSvg,
  DeleteFileIconSvg,
  OutlineDateCalendar,
} from 'assets/icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import { Controller, useForm } from 'react-hook-form';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import Button from 'ui/button';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import RHFTextArea from 'components/hook-form/RHFTextArea';
import { DocumentPickerAsset } from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { zodResolver } from '@hookform/resolvers/zod';
import RHFDateField from 'components/hook-form/RHFDateField';
import { useMemo, useRef, useState } from 'react';
import RenderFileIcon from 'ui/general/RenderFileIcon';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import mime from 'mime';
import { useTranslation } from 'react-i18next';
import ImageAndDocPicker from 'ui/general/ImageAndDocPicker';
import { ImagePickerAsset } from 'expo-image-picker';
import { IRemoteWorkPermissionFormType } from 'types & schemas/remoteWorkPermission/remoteWorkPermission.types';
import { createDynamicWorkPermissionSchema } from 'types & schemas/remoteWorkPermission/remoteWorkPermission.schemas';
import useGlobalState from 'states/global.state';
import useDeepCompareEffect from 'hooks/useDeepCompareEffect';
import BottomSheet from '@gorhom/bottom-sheet';
import CommonUserSelectorSheet from 'ui/sheets/CommonUserSelectorSheet';
import Typography from 'ui/typography';
import { StyledSelectInput } from 'ui/forms/SelectField';
import { router } from 'expo-router';
import { Toast } from 'react-native-toast-notifications';
import moment from 'moment';
import useSectors from 'hooks/useSectors';
import useDivisions from 'hooks/useDivisions';
import useCenters from 'hooks/useCenters';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import RHFTextfield from 'components/hook-form/RHFTextfield';
import Checkbox from 'ui/forms/Checkbox';
import RemoteWorkTermsDialog from 'components/services/RemoteWorkTermsDialog';
import { Keyboard, Platform } from 'react-native';

type IFile = {
  base64: string;
  type: string;
  ext: string;
};

const RemoteWorkPermission = () => {
  const bottomSheetRef = useRef<BottomSheet>(null);
  const { top, bottom } = useSafeAreaInsets();
  const [t] = useTranslation();
  const { user } = useGlobalState();

  const [file, setFile] = useState<IFile | null>(null);
  const [open, setOpen] = useState(false);
  const [disableCheckbox, setDisableCheckbox] = useState(true);
  const [accepted, setAccepted] = useState(false);

  const { sectorsList, isLoading: sectorLoading } = useSectors({
    enabled: user?.organization?.orgId === 1,
  });

  const schema = createDynamicWorkPermissionSchema(
    user?.organization?.orgId === 1
  );

  const defaultValues = useMemo<IRemoteWorkPermissionFormType>(
    () => ({
      fromDate: '',
      toDate: '',
      reason: '',
      lineManagerId: 0,
      lineManagerName: '',
      sectorId: '',
      divisionId: '',
      centerId: '',
      grade: user?.gradeEn ?? user?.gradeAr ?? '',
      title: user?.title ?? '',
    }),
    [user]
  );

  const methods = useForm<IRemoteWorkPermissionFormType>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const { handleSubmit, reset, control, watch, setValue } = methods;

  const managerName = watch('lineManagerName');
  const startDate = watch('fromDate');
  const sectorId = watch('sectorId');

  const { divisionsList, isLoading: divisionLoading } = useDivisions({
    enabled: user?.organization?.orgId === 1 && !!sectorId,
    sectorId: sectorId ?? '',
  });

  const { centersList, isLoading: centerLoading } = useCenters({
    enabled: user?.organization?.orgId === 1 && sectorId === '7',
  });

  useDeepCompareEffect(() => {
    if (!!user?.manager && user?.manager?.userId) {
      reset(prev => ({
        ...prev,
        lineManagerId: user?.manager?.userId as number,
        lineManagerName: user?.manager?.userNameEn as string,
      }));
    }
  }, [user?.manager]);

  const { mutate: submitRequest, isPending: isLoading } = useMutation({
    mutationKey: ['dmthub/service/submitRequest'],
    mutationFn: (body: any) =>
      axios.post(`/v1/dmthub/service/submitRequest`, body, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }),
    onSuccess: (res: AxiosApiResponse<string>) => {
      if (res.data.result) {
        reset(defaultValues);
        router.back();
        Toast.show(t('toast.permissionRequest'), {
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
      console.log('error-->', err?.response?.data?.error.message_Ar);
    },
  });

  const onSubmit = async (data: IRemoteWorkPermissionFormType) => {
    Keyboard.dismiss();
    const formData = new FormData();

    const modifiedData = {
      content: {
        serviceId: '702',
        requestDetails: [
          {
            key: 'fromDate',
            value: moment(data.fromDate).format('DD/MM/YYYY'),
          },
          {
            key: 'toDate',
            value: moment(data.toDate).format('DD/MM/YYYY'),
          },

          {
            key: 'reason',
            value: data.reason,
          },
          {
            key: 'lineManagerId',
            value: data.lineManagerId,
          },
          {
            key: 'lineManagerName',
            value: data?.lineManagerName,
          },
          ...(user?.organization?.orgId === 1
            ? [
                {
                  key: 'sectorId',
                  value: data?.sectorId,
                },
                {
                  key: 'divisionId',
                  value: data?.divisionId,
                },
                {
                  key: 'employeeId',
                  value: user?.employeeId,
                },
                {
                  key: 'grade',
                  value: data?.grade,
                },
                {
                  key: 'title',
                  value: data?.title,
                },
                {
                  key: 'name',
                  value: user?.nameEn ?? user?.nameAr,
                },
              ]
            : []),
          ...(user?.organization?.orgId === 1 && sectorId === '7'
            ? [
                {
                  key: 'centerId',
                  value: data?.centerId,
                },
              ]
            : []),
        ],
      },
      user_id: user?.id,
    };
    formData.append('data', JSON.stringify(modifiedData));
    if (!!file) {
      formData?.append('file', file as any);
    }
    submitRequest(formData);
  };

  return (
    <YStack f={1} pt={top} bg='white'>
      <PrimaryHeader hasBackBtn title={t('services.remoteWorkPermission')} />
      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <YStack px='$16' pt='$20' f={1}>
          <KeyboardAwareScrollView
            contentContainerStyle={{
              flexGrow: 1,
              marginVertical: 3,
            }}
            extraScrollHeight={Platform.OS === 'ios' ? 40 : 80}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps='handled'
          >
            {user?.organization?.orgId === 1 && (
              <>
                <RHFSelectField
                  name='sectorId'
                  label={t('services.sector')}
                  LabelProps={{ color: '#7B7B7B' }}
                  options={sectorsList}
                  placeholder={t('services.selectSector')}
                  optionWindowTitle={t('services.selectSector')}
                  isLoading={sectorLoading}
                  ContainerProps={{ mb: '$16' }}
                />
                <RHFSelectField
                  name='divisionId'
                  label={t('services.division')}
                  placeholder={t('services.selectDivision')}
                  optionWindowTitle={t('services.selectDivision')}
                  LabelProps={{ color: '#7B7B7B' }}
                  options={divisionsList}
                  isLoading={divisionLoading}
                  ContainerProps={{ mb: '$16' }}
                />
                {sectorId === '7' && (
                  <RHFSelectField
                    name='centerId'
                    label={t('services.center')}
                    placeholder={t('services.selectCenter')}
                    optionWindowTitle={t('services.selectCenter')}
                    LabelProps={{ color: '#7B7B7B' }}
                    options={centersList}
                    isLoading={centerLoading}
                    ContainerProps={{ mb: '$16' }}
                  />
                )}
                <RHFTextfield
                  name='grade'
                  label={t('services.grade')}
                  LabelProps={{ color: '#7B7B7B' }}
                  placeholder={t('services.grade')}
                  ContainerProps={{ mb: '$16' }}
                />
                <RHFTextfield
                  name='title'
                  label={t('services.title')}
                  LabelProps={{ color: '#7B7B7B' }}
                  placeholder={t('services.title')}
                  ContainerProps={{ mb: '$16' }}
                />
              </>
            )}
            <RHFDateField
              name='fromDate'
              label={t('services.startDate')}
              placeholder={t('services.selectDate')}
              endIcon={<OutlineDateCalendar color='#00A2A0' />}
              LabelProps={{ color: '#7B7B7B' }}
              ContainerProps={{ mb: '$16' }}
              pickerProps={{
                minimumDate:
                  user?.organization?.orgId === 1
                    ? moment().add(5, 'days').toDate()
                    : new Date(),
              }}
            />
            <RHFDateField
              name='toDate'
              label={t('services.endDate')}
              placeholder={t('services.selectDate')}
              endIcon={<OutlineDateCalendar color='#00A2A0' />}
              LabelProps={{ color: '#7B7B7B' }}
              ContainerProps={{ mb: '$16' }}
              pickerProps={{
                minimumDate: !!startDate ? new Date(startDate) : undefined,
              }}
            />
            <Controller
              control={control}
              name='lineManagerId'
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <YStack width='100%' mb='$16'>
                      <XStack ai='flex-start'>
                        <Typography size='$16' medium mb='$8' color='#7B7B7B'>
                          {t('services.lineManager')}
                        </Typography>
                      </XStack>
                      <XStack width='100%'>
                        <StyledSelectInput
                          variant='large'
                          hasError={!!error}
                          onPress={() => {
                            Keyboard.dismiss();
                            bottomSheetRef.current?.expand();
                          }}
                        >
                          <Typography
                            size='$16'
                            lineHeight='$20'
                            color='$primary'
                          >
                            {managerName}
                          </Typography>
                        </StyledSelectInput>
                      </XStack>
                      {!!error && !!error?.message && (
                        <Typography col='red' fontSize='$12' ml='$10'>
                          {t(error?.message)}
                        </Typography>
                      )}
                    </YStack>
                    <CommonUserSelectorSheet
                      defaultSelectedUser={
                        field?.value
                          ? {
                              id: field?.value,
                              name: managerName,
                            }
                          : null
                      }
                      bottomSheetRef={bottomSheetRef}
                      onSelect={user => {
                        field.onChange(user?.id);
                        setValue('lineManagerName', user?.name ?? '', {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                        bottomSheetRef.current?.close();
                      }}
                    />
                  </>
                );
              }}
            />
            <RHFTextArea
              name='reason'
              label={t('inbox.details')}
              LabelProps={{ color: '#7B7B7B' }}
              placeholder={t('common.writeHere')}
              ContainerProps={{ mb: '$16' }}
            />
            <XStack ai='center' gap='$10' mb='$8'>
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
                    onPress={() => {
                      Keyboard.dismiss();
                      setFile(null);
                    }}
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
            {user?.organization?.orgId === 1 && (
              <>
                <Typography
                  color='blue'
                  textDecorationLine='underline'
                  py='$8'
                  mb='$8'
                  onPress={() => {
                    Keyboard.dismiss();
                    setOpen(true);
                    setDisableCheckbox(false);
                  }}
                >
                  {t('services.termAndConditions')}
                </Typography>
                <XStack gap='$10' mb='$16'>
                  <Checkbox
                    checked={accepted}
                    variant={disableCheckbox ? 'disabled' : 'primary'}
                    disabled={disableCheckbox}
                    onCheckedChange={() => {
                      if (!disableCheckbox) {
                        setAccepted(prev => !prev);
                      }
                    }}
                  />
                  <Typography f={1} size='$14'>
                    {t(`services.acknowledgeText`)}
                  </Typography>
                </XStack>
              </>
            )}
          </KeyboardAwareScrollView>
          <FormSubmitter>
            <Button
              mb={bottom + 20}
              size='large'
              disabled={user?.organization?.orgId === 1 && !accepted}
              isLoading={isLoading}
            >
              {t('common.submit')}
            </Button>
          </FormSubmitter>
        </YStack>
      </FormProvider>
      <RemoteWorkTermsDialog
        open={open}
        handleClose={() => {
          setOpen(false);
          setAccepted(true);
        }}
      />
    </YStack>
  );
};

export default RemoteWorkPermission;
