import {
  AddIconSvg,
  DeleteFileIconSvg,
  OutlineClock,
  OutlineDateCalendar,
} from 'assets/icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography from 'ui/typography';
import { Controller, useForm } from 'react-hook-form';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import Button from 'ui/button';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import RHFTextArea from 'components/hook-form/RHFTextArea';
import * as FileSystem from 'expo-file-system';
import { zodResolver } from '@hookform/resolvers/zod';
import { usePermissionFormSchema } from 'types & schemas/requestPermission/requestPermission.schemas';
import {
  IRequestPermissionFormType,
  SubmitRequestType,
} from 'types & schemas/requestPermission/requestPermission.types';
import RHFDateField from 'components/hook-form/RHFDateField';
import { useEffect, useState } from 'react';
import { Toast } from 'react-native-toast-notifications';
import { router, useLocalSearchParams } from 'expo-router';
import RenderFileIcon from 'ui/general/RenderFileIcon';
import useGetTaUser from 'hooks/useGetTAUser';
import useTaPermissionsType from 'hooks/useTaPermissionsType';
import { find } from 'lodash';
import useTaPermissionsRemainingBalance from 'hooks/useTaPermissionRemainingBalance';
import RadioGroupField from 'ui/forms/RadioGroupField';
import Checkbox from 'ui/forms/Checkbox';
import RHFTextfield from 'components/hook-form/RHFTextfield';
import moment from 'moment';
import mime from 'mime';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import useDialogState from 'states/dialog.state';
import { useTranslation } from 'react-i18next';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import ImageAndDocPicker from 'ui/general/ImageAndDocPicker';
import { ImagePickerAsset } from 'expo-image-picker';
import { DocumentPickerAsset } from 'expo-document-picker';

type IFile = {
  base64: string;
  type: string;
  ext: string;
};

const defaultValues: IRequestPermissionFormType = {
  isFlexible: false,
  isForPeriod: false,
  isFullDay: false,
  permDate: new Date().toISOString(),
  permId: '',
  endDate: '',
  flexibleTimeHours: '',
  flexibleTimeMinutes: '',
  fromTime: '',
  toTime: '',
  remark: '',
};

const RequestPermission = () => {
  const { top, bottom } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { taUser } = useGetTaUser();
  const { data: prevData } = useLocalSearchParams();
  const { setErrorDialog } = useDialogState();
  const {
    taPermissionTypeDropdownList,
    taPermissionTypeList,
    isLoading: permissionTypeLoading,
  } = useTaPermissionsType({ empId: taUser?.taEmployeeId });

  const [isRemarkRequired, setIsRemarkRequired] = useState(false);

  const [file, setFile] = useState<IFile | null>(null);

  const schema = usePermissionFormSchema(isRemarkRequired);

  const methods = useForm<IRequestPermissionFormType>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const { handleSubmit, reset, watch, control, clearErrors, setValue } =
    methods;

  const selectedPermissionType = watch('permId');
  const permDate = watch('permDate');
  const isForPeriod = watch('isForPeriod');
  const isFlexible = watch('isFlexible');
  const isFullDay = watch('isFullDay');
  const startTime = watch('fromTime');
  const toTime = watch('toTime');
  const flexibleTimeHours = watch('flexibleTimeHours');
  const flexibleTimeMinutes = watch('flexibleTimeMinutes');
  const [t] = useTranslation();

  const selectedPermission = find(taPermissionTypeList, {
    permId: +selectedPermissionType,
  });

  const { remainingBalance, isLoading: balanceLoading } =
    useTaPermissionsRemainingBalance({
      permId: selectedPermissionType,
      empId: taUser?.taEmployeeId,
      permDate: selectedPermission?.showRemainingBalance ? permDate : '',
    });

  useEffect(() => {
    if (taPermissionTypeList?.length > 0 && selectedPermissionType) {
      const selectedPermission = find(taPermissionTypeList, {
        permId: +selectedPermissionType,
      });

      if (!!selectedPermission) {
        if (selectedPermission?.remarksIsMandatory) {
          setIsRemarkRequired(true);
        } else {
          setIsRemarkRequired(false);
          clearErrors('remark');
        }
      }
    }
  }, [selectedPermissionType, taPermissionTypeList]);

  useEffect(() => {
    if (!!prevData) {
      const newData = JSON.parse(
        prevData as string
      ) as Partial<IRequestPermissionFormType>;
      if (!!newData) {
        reset({
          ...defaultValues,
          ...newData,
        });
      }
    }
  }, [prevData, defaultValues]);

  useEffect(() => {
    clearErrors('flexibleTimeMinutes');
  }, [flexibleTimeHours]);
  useEffect(() => {
    clearErrors('flexibleTimeHours');
  }, [flexibleTimeMinutes]);

  const getSpecificMinsDiff = () => {
    if (!startTime || !toTime) {
      return 0;
    }
    const startTimeT = moment(startTime).format('HH:mm');
    const endTimeT = moment(toTime).format('HH:mm');
    const a = moment(startTimeT, 'HH:mm');
    const b = moment(endTimeT, 'HH:mm');
    return b.diff(a, 'minutes');
  };

  const getFlexibleMinsDiff = () => {
    if (!flexibleTimeHours && !flexibleTimeMinutes) {
      return 0;
    }
    const fH = flexibleTimeHours ? +flexibleTimeHours : 0;
    const fs = flexibleTimeMinutes ? +flexibleTimeMinutes : 0;
    return fH * 60 + fs;
  };

  const getDurationError = (): { hasError: boolean; message: string } => {
    if (isFullDay) {
      return {
        hasError: false,
        message: '',
      };
    }

    const minDuration = isFlexible
      ? getFlexibleMinsDiff()
      : getSpecificMinsDiff();

    if (
      selectedPermission?.minDuration &&
      minDuration < selectedPermission?.minDuration
    ) {
      return {
        hasError: true,
        message: `${t('message.minDuration')} ${
          selectedPermission?.minDuration
        } ${t('services.minutes')}`,
      };
    }
    if (
      selectedPermission?.maxDuration &&
      minDuration > selectedPermission?.maxDuration
    ) {
      return {
        hasError: true,
        message: `${t('message.maxDuration')} ${
          selectedPermission?.maxDuration
        } ${t('services.minutes')}`,
      };
    }

    return {
      hasError: false,
      message: '',
    };
  };

  const { mutate: submitRequest, isPending: isLoading } = useMutation({
    mutationKey: ['ta/permissionRequest/submit'],
    mutationFn: (body: SubmitRequestType) =>
      axios.post(`/v1/ta/permissionRequest/submit`, body),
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
        Toast.show(t('toast.permissionRequest'), {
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

  const onSubmit = async (data: IRequestPermissionFormType) => {
    const permission = find(taPermissionTypeList, {
      permId: +data?.permId,
    });

    if (!!permission && permission?.attachmentIsMandatory && file === null) {
      Toast.show(t('toast.pleaseSelectAttachment'), { type: 'error' });
      return;
    }

    if (permission?.allowedAfterDays && permission?.allowedBeforeDays) {
      const today = moment().startOf('day');
      const maxFutureDate = today
        .clone()
        .add(+permission?.allowedAfterDays, 'days')
        .startOf('day');
      const minPastDate = today
        .clone()
        .subtract(+permission?.allowedBeforeDays, 'days')
        .startOf('day');

      const selectedData = moment(data?.permDate).startOf('day');

      if (selectedData?.isAfter(maxFutureDate)) {
        setErrorDialog({
          open: true,
          message: `${t('message.selectedPermissionType')} ${
            permission?.allowedAfterDays
          } ${t('message.days')}`,
          btnText: t('message.ok'),
        });
        return;
      }

      if (selectedData?.isBefore(minPastDate)) {
        setErrorDialog({
          open: true,
          message: `${t('message.selectedPermissionTypeBefore')} ${
            permission?.allowedBeforeDays
          } ${t('message.days')}`,
          btnText: t('message.ok'),
        });
        return;
      }
    }

    if (getDurationError().hasError) {
      Toast.show(getDurationError().message, { type: 'error' });
      return;
    }

    const body: SubmitRequestType = {
      attachmentInfo: !!file
        ? {
            attachmentContent: file?.base64 ?? '',
            attachmentExt: file?.ext ?? '',
          }
        : null,
      endDate: data?.isForPeriod ? data?.endDate : '',
      flexibilePermissionDuration: data?.isFullDay
        ? 0
        : data?.isFlexible
        ? getFlexibleMinsDiff()
        : 0,
      fromTime: data?.isFullDay ? '' : !data?.isFlexible ? data?.fromTime : '',
      isFlexible: data?.isFlexible,
      isForPeriod: data?.isForPeriod,
      isFullDay: data?.isFullDay,
      permDate: data?.permDate,
      permId: +data?.permId,
      remarks: data?.remark,
      taEmployeeId: taUser?.taEmployeeId!,
      taUserId: taUser?.id!,
      toTime: data?.isFullDay ? '' : !data?.isFlexible ? data?.toTime : '',
    };

    submitRequest(body);
  };

  return (
    <YStack f={1} pt={top} bg='white'>
      <PrimaryHeader hasBackBtn title={t('services.requestPermission')} />
      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <YStack px='$16' pt='$20' f={1}>
          <KeyboardAwareScrollView
            contentContainerStyle={{ flexGrow: 1, marginVertical: 3 }}
            showsVerticalScrollIndicator={false}
          >
            <RHFSelectField
              isLoading={permissionTypeLoading}
              name='permId'
              variant='medium'
              label={t('services.permissionType')}
              placeholder={t('common.pleaseSelect')}
              optionWindowTitle={t('services.selectPermissionType')}
              options={taPermissionTypeDropdownList}
              onChange={() => {
                setValue('isForPeriod', false, { shouldDirty: true });
                setValue('isFullDay', false, { shouldDirty: true });
                setValue('isFlexible', false, { shouldDirty: true });
              }}
              LabelProps={{ color: '#7B7B7B' }}
              ContainerProps={{ mb: '$16' }}
            />
            {selectedPermission?.generalGuide ||
            selectedPermission?.generalGuideAr ? (
              <YStack
                mb='$20'
                bg={'#FDFEC9'}
                py='$16'
                px='$12'
                gap='$4'
                br={'$2'}
                f={1}
                bw='$1'
                boc={'#F8F8F8'}
              >
                <Typography size='$14' medium col={'#838383'}>
                  <LanguageContentSwitcher
                    titleEn={selectedPermission?.generalGuide}
                    titleAr={selectedPermission?.generalGuideAr}
                  />
                </Typography>
              </YStack>
            ) : null}
            {selectedPermission?.hasPermissionForPeriod && (
              <>
                <Controller
                  name='isForPeriod'
                  control={control}
                  render={({ field: { onChange, value } }) => {
                    return (
                      <RadioGroupField
                        ContainerProps={{ mb: '$16' }}
                        value={value ? 'true' : 'false'}
                        options={[
                          {
                            value: 'false',
                            label: t('services.oneTimePermission'),
                          },
                          {
                            value: 'true',
                            label: t('services.permissionForPeriod'),
                          },
                        ]}
                        onPressOption={val => {
                          if (val === 'true') {
                            onChange(true);
                          } else {
                            onChange(false);
                          }
                        }}
                      />
                    );
                  }}
                />
              </>
            )}
            <RHFDateField
              name='permDate'
              variant='medium'
              label={
                isForPeriod ? t('services.startDate') : t('services.dateAt')
              }
              placeholder={t('services.selectDate')}
              endIcon={<OutlineDateCalendar color='#00A2A0' />}
              LabelProps={{ color: '#7B7B7B' }}
              ContainerProps={{ mb: '$16' }}
            />
            {isForPeriod && (
              <RHFDateField
                name='endDate'
                variant='medium'
                label={t('services.endDate')}
                endIcon={<OutlineDateCalendar color='#00A2A0' />}
                placeholder={t('services.selectDate')}
                LabelProps={{ color: '#7B7B7B' }}
                ContainerProps={{ mb: '$16' }}
              />
            )}
            {selectedPermission?.showRemainingBalance && (
              <YStack gap='$8' mb='$16'>
                <Typography size='$16' fontWeight={400} col={'#7B7B7B'}>
                  {t('services.remainingBalance')}
                </Typography>
                <YStack
                  bg={'#F8F8F8'}
                  py='$16'
                  px='$12'
                  gap='$4'
                  br={'$2'}
                  f={1}
                >
                  {balanceLoading ? (
                    <DefaultSpinner />
                  ) : (
                    <Typography size='$14' medium col={'#838383'}>
                      {`${remainingBalance} ${t('services.hours')}`}
                    </Typography>
                  )}
                </YStack>
              </YStack>
            )}
            {selectedPermission?.hasFullDayPermission && (
              <Controller
                name='isFullDay'
                control={control}
                render={({ field: { onChange, value } }) => {
                  return (
                    <XStack ai='center' gap='$8' mb='$16'>
                      <Checkbox
                        checked={value}
                        onCheckedChange={val => {
                          onChange(val);
                        }}
                      />
                      <Typography size='$12'>
                        {t('services.isFullDay')}
                      </Typography>
                    </XStack>
                  );
                }}
              />
            )}
            {!isFullDay && (
              <>
                {selectedPermission?.hasPermissionForPeriod && (
                  <>
                    <Controller
                      name='isFlexible'
                      control={control}
                      render={({ field: { onChange, value } }) => {
                        return (
                          <RadioGroupField
                            ContainerProps={{ mb: '$16' }}
                            value={value ? 'true' : 'false'}
                            options={[
                              {
                                value: 'false',
                                label: t('services.specificTime'),
                              },
                              {
                                value: 'true',
                                label: t('services.flexibleTime'),
                              },
                            ]}
                            onPressOption={val => {
                              if (val === 'true') {
                                onChange(true);
                              } else {
                                onChange(false);
                              }
                            }}
                          />
                        );
                      }}
                    />
                  </>
                )}
                {isFlexible ? (
                  <>
                    <XStack gap='$8'>
                      <XStack f={1}>
                        <RHFTextfield
                          name='flexibleTimeHours'
                          keyboardType='decimal-pad'
                          label={t('services.hours')}
                          placeholder={t('services.hH')}
                          variant='medium'
                          LabelProps={{ color: '#7B7B7B' }}
                          ContainerProps={{ mb: '$16' }}
                          disableDecimalNumbers
                        />
                      </XStack>
                      <XStack f={1}>
                        <RHFTextfield
                          name='flexibleTimeMinutes'
                          label={t('services.minutes')}
                          keyboardType='decimal-pad'
                          placeholder={t('services.mM')}
                          variant='medium'
                          LabelProps={{ color: '#7B7B7B' }}
                          ContainerProps={{ mb: '$16' }}
                          disableDecimalNumbers
                        />
                      </XStack>
                    </XStack>
                  </>
                ) : (
                  <>
                    <RHFDateField
                      name='fromTime'
                      mode='time'
                      label={t('services.startFrom')}
                      variant='medium'
                      placeholder={t('services.selectStartTime')}
                      endIcon={<OutlineClock />}
                      LabelProps={{ color: '#7B7B7B' }}
                      ContainerProps={{ mb: '$16' }}
                      onChange={date => {
                        const startTimeT = moment(date).format('HH:mm');
                        if (!!toTime) {
                          const endTimeT = moment(toTime).format('HH:mm');
                          if (
                            moment(endTimeT, 'HH:mm').isBefore(
                              moment(startTimeT, 'HH:mm')
                            )
                          ) {
                            setValue('toTime', date, { shouldDirty: true });
                          }
                        }
                      }}
                    />
                    <RHFDateField
                      name='toTime'
                      mode='time'
                      label={t('services.endAt')}
                      variant='medium'
                      placeholder={t('services.selectEndTime')}
                      endIcon={<OutlineClock />}
                      LabelProps={{ color: '#7B7B7B' }}
                      ContainerProps={{ mb: '$16' }}
                      pickerProps={{
                        minimumDate: startTime
                          ? new Date(startTime)
                          : undefined,
                      }}
                    />
                  </>
                )}
                <YStack gap='$8' mb='$16'>
                  <Typography size='$16' fontWeight={400} col='#7B7B7B'>
                    {t('services.duration')}
                  </Typography>
                  {!!selectedPermission && (
                    <XStack ai='center' gap='$16'>
                      <XStack>
                        <Typography size='$10' bold col='#7B7B7B'>
                          {t('services.minDuration')}
                        </Typography>
                        <Typography size='$10' bold>
                          {`${selectedPermission?.minDuration} ${t(
                            'services.minutes'
                          )}`}
                        </Typography>
                      </XStack>
                      <XStack>
                        <Typography size='$11' bold col='#7B7B7B'>
                          {t('services.maxDuration')}
                        </Typography>
                        <Typography size='$11' bold>
                          {`${selectedPermission?.maxDuration} ${t(
                            'services.minutes'
                          )}`}
                        </Typography>
                      </XStack>
                    </XStack>
                  )}
                  <YStack
                    bg={getDurationError()?.hasError ? '#FFF3EF' : '#F8F8F8'}
                    py='$16'
                    px='$12'
                    gap='$4'
                    br={'$2'}
                    f={1}
                    bw='$1'
                    boc={getDurationError()?.hasError ? '#D51414' : '#F8F8F8'}
                  >
                    <Typography
                      size='$14'
                      medium
                      col={getDurationError()?.hasError ? '#D51414' : '#838383'}
                    >
                      {`${
                        isFlexible
                          ? getFlexibleMinsDiff()
                          : getSpecificMinsDiff()
                      } ${t('services.minutes')}`}
                    </Typography>
                  </YStack>
                  {getDurationError().hasError && (
                    <Typography col='red' fontSize='$12' ml='$10'>
                      {getDurationError().message}
                    </Typography>
                  )}
                </YStack>
              </>
            )}
            <RHFTextArea
              name='remark'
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
            <Button mb={bottom + 10} size='large' isLoading={isLoading}>
              {t('common.submit')}
            </Button>
          </FormSubmitter>
        </YStack>
      </FormProvider>
    </YStack>
  );
};

export default RequestPermission;
