import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useTranslation } from 'react-i18next';
import { Toast } from 'react-native-toast-notifications';
import moment from 'moment';

// Components
import PrimaryHeader from 'ui/general/PrimaryHeader';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import Button from 'ui/button';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import RHFDateField from 'components/hook-form/RHFDateField';
import RHFTextArea from 'components/hook-form/RHFTextArea';
import Typography from 'ui/typography';

// Service Components
import AbsenceTypeSelector from 'components/services/AbsenceTypeSelector';
import AbsenceBalanceDisplay from 'components/services/AbsenceBalanceDisplay';
import AbsenceReasonSelector from 'components/services/AbsenceReasonSelector';
import DynamicAdditionalField from 'components/services/DynamicAdditionalField';
import LeaveRequestAttachmentPicker from 'components/services/LeaveRequestAttachmentPicker';
import DurationAndBalanceCalculator from 'components/services/DurationAndBalanceCalculator';

// Hooks
import useAbsenceDisplayFields from 'hooks/useAbsenceDisplayFields';
import useFusionSelfDetail from 'hooks/useFusionSelfDetail';
import useFusionEmployeeInfo from 'hooks/useFusionEmployeeInfo';
import useWorkerAssignee from 'hooks/useWorkerAssignee';
import useAbsenceBalance from 'hooks/useAbsenceBalance';

// Types and Schemas
import { useLeaveRequestFormSchema } from 'types & schemas/leaveRequests/leaveRequest.schema';
import {
  LeaveRequestFormData,
  DisplayField,
  AdditionalField,
  AbsenceType,
  SubmitLeaveRequestData,
} from 'types & schemas/leaveRequests/leaveRequests.types';

// Icons
import { EyeOpenOutlinedIconSvg, OutlineDateCalendar } from 'assets/icons';
import TextField from 'ui/forms/TextField';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { router } from 'expo-router';
import useDeepCompareEffect from 'hooks/useDeepCompareEffect';
import i18n from 'utils/i18n';

type IFile = {
  base64: string;
  type: string;
  ext: string;
  name: string;
};

const defaultValues: LeaveRequestFormData = {
  absenceTypeId: '',
  assignmentId: '',
  absenceStartDate: '',
  absenceEndDate: '',
  reason: '',
  comments: '',
  attachments: [],
  additionalFields: {},
};

const LeaveRequest = () => {
  const { top, bottom } = useSafeAreaInsets();
  const { t } = useTranslation();

  // State
  const [displayFields, setDisplayFields] = useState<DisplayField | null>(null);
  const [selectedFile, setSelectedFile] = useState<IFile | null>(null);
  const [additionalFieldsRequired, setAdditionalFieldsRequired] = useState<
    Record<string, boolean>
  >({});
  const [selectedAbsenceType, setSelectedAbsenceType] =
    useState<AbsenceType | null>(null);

  // Form setup
  const schema = useLeaveRequestFormSchema(
    displayFields?.comments === 'ENTRY_REQUIRED',
    displayFields?.reason === 'ENTRY_REQUIRED',
    displayFields?.absenceStartDate === 'ENTRY_REQUIRED',
    displayFields?.absenceEndDate === 'ENTRY_REQUIRED',
    selectedAbsenceType?.durationUOMCode !== 'C',
    additionalFieldsRequired
  );

  const methods = useForm<LeaveRequestFormData>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const { handleSubmit, reset, watch, setValue } = methods;
  const selectedAbsenceTypeId = watch('absenceTypeId');
  const absenceStartDate = watch('absenceStartDate');
  const absenceEndDate = watch('absenceEndDate');

  // API hooks
  const { fusionSelfDetail } = useFusionSelfDetail();
  const { fusionUser } = useFusionEmployeeInfo(
    fusionSelfDetail?.personNumber as number
  );
  const { workerAssigneeList, isLoading: isLoadingAssignee } =
    useWorkerAssignee(fusionUser?.personId);
  const { displayFieldsData } = useAbsenceDisplayFields(selectedAbsenceTypeId);
  const { balanceData } = useAbsenceBalance({
    absenceTypeId: selectedAbsenceTypeId,
    personId: fusionUser?.personId,
  });

  // Duration code helpers
  const durationCode = selectedAbsenceType?.durationUOMCode;
  const isHourly = durationCode === 'H';

  // Function to calculate hours based on day of week
  const calculateHoursForDate = (dateString: string): string => {
    if (!dateString) return '8';
    const date = moment(dateString);
    const dayOfWeek = date.day();
    // Friday = 5
    if (dayOfWeek === 5) {
      return '4.5';
    }
    // Weekdays = 8 hours
    return '8';
  };

  // Update display fields when absence type changes
  useDeepCompareEffect(() => {
    if (!!displayFieldsData) {
      setDisplayFields(displayFieldsData);

      // Set required fields for additional fields
      const requiredFields: Record<string, boolean> = {};
      displayFieldsData?.additionFileds?.forEach(field => {
        if (field.required) {
          requiredFields[field.fieldCode] = true;
        }
      });
      setAdditionalFieldsRequired(requiredFields);
    }
  }, [displayFieldsData]);

  const { mutate: submitLeaveRequest, isPending: isLoading } = useMutation({
    mutationKey: ['oracle-fusion/absence/create'],
    mutationFn: (body: SubmitLeaveRequestData) =>
      axios.post(`/v1/oracle-fusion/absence/create`, body),
    onSuccess: (res: AxiosApiResponse<boolean>) => {
      if (res.data.status) {
        reset(defaultValues);
        router.back();
        Toast.show(t('toast.leaveRequestSuccess'), {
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

  const onSubmit = async (data: LeaveRequestFormData) => {
    try {
      const additionalFields: Record<string, any> = {};

      displayFields?.additionFileds?.forEach(val => {
        if (
          data.additionalFields[val.fieldCode] !== undefined ||
          data.additionalFields[val.fieldCode] !== ''
        ) {
          additionalFields[val.fieldCode] =
            data.additionalFields[val.fieldCode];
        }
      });

      const submitData: SubmitLeaveRequestData = {
        lang: i18n.language ?? 'en',
        personId: fusionUser?.personId as number,
        assignmentId: data?.assignmentId,
        absenceType: selectedAbsenceType?.typeName as string,
        absenceTypeId: parseInt(data.absenceTypeId),
        legalEntityId: `${fusionUser?.legalEntityId}`,
        startDate: data.absenceStartDate
          ? moment(data.absenceStartDate).format('YYYY-MM-DD')
          : '',
        endDate: data.absenceEndDate
          ? moment(data.absenceEndDate).format('YYYY-MM-DD')
          : '',
        startDateDuration: isHourly
          ? calculateHoursForDate(data.absenceStartDate)
          : '1',
        endDateDuration: isHourly
          ? calculateHoursForDate(data.absenceEndDate)
          : '1',
        absenceStatusCd: 'SUBMITTED',
        absenceReason: data.reason,
        comments: data.comments,
        absenceAttachments: selectedFile
          ? [
              {
                categoryName: 'MISC',
                datatypeCode: 'FILE',
                fileName: selectedFile.name,
                title: selectedFile.name,
                description: selectedFile.name,
                fileContents: selectedFile.base64,
                uploadedFileContentType: selectedFile.type,
              },
            ]
          : [],
        absenceRecordingDFF:
          displayFields?.additionFileds &&
          displayFields.additionFileds.length > 0
            ? [
                {
                  __FLEX_Context: data.absenceTypeId,
                  ...additionalFields,
                },
              ]
            : [],
      };
      submitLeaveRequest(submitData);
    } catch (error) {
      console.error('Submit error:', error);
      Toast.show(t('toast.leaveRequestError'), { type: 'error' });
    }
  };

  return (
    <YStack f={1} pt={top} bg='white'>
      <PrimaryHeader
        hasBackBtn
        title={t('services.leavesRequest')}
        hasRightBtn
        rightBtnIcon={EyeOpenOutlinedIconSvg}
        onPressRightBtn={() =>
          router.navigate('/private/services/leaveRequest/myRequests')
        }
      />
      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <YStack px='$16' pt='$20' f={1}>
          <KeyboardAwareScrollView
            contentContainerStyle={{ flexGrow: 1, marginVertical: 3 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Absence Type Selector */}
            <AbsenceTypeSelector
              name='absenceTypeId'
              onAbsenceTypeChange={val => {
                setSelectedAbsenceType(val);
                reset({
                  ...defaultValues,
                  absenceTypeId: val?.typeId.toString(),
                  assignmentId: fusionUser?.assignmentId.toString(),
                });
              }}
            />

            {/* Business Title Selector */}
            <RHFSelectField
              name='assignmentId'
              variant='medium'
              label={t('services.businessTitle')}
              placeholder={t('common.pleaseSelect')}
              optionWindowTitle={t('services.selectBusinessTitle')}
              options={workerAssigneeList}
              isLoading={isLoadingAssignee}
              LabelProps={{ color: '#7B7B7B' }}
              ContainerProps={{ mb: '$16' }}
            />

            {/* Absence Balance Display */}
            <AbsenceBalanceDisplay balanceData={balanceData} />

            {/* Dates Section */}
            <Typography size='$18' fontWeight='600' mb='$16' col='#333'>
              {t('services.dates')}
            </Typography>

            {/* Start Date */}
            {displayFieldsData?.absenceStartDate &&
              displayFieldsData.absenceStartDate !== 'DO_NOT_DISPLAY' && (
                <RHFDateField
                  name='absenceStartDate'
                  variant='medium'
                  label={t('services.startDate')}
                  placeholder={t('services.selectDate')}
                  endIcon={<OutlineDateCalendar color='#00A2A0' />}
                  LabelProps={{ color: '#7B7B7B' }}
                  ContainerProps={{ mb: '$16' }}
                  onChange={val => {
                    setValue('absenceStartDate', val, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue('absenceEndDate', val, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }}
                />
              )}

            {!!absenceStartDate && (
              <TextField
                variant='medium'
                label={t('services.startDateDuration')}
                value={
                  isHourly
                    ? `${calculateHoursForDate(absenceStartDate)} ${t(
                        'services.hours'
                      )}`
                    : t('services.fullDay')
                }
                isDisabled
                LabelProps={{ color: '#7B7B7B' }}
                ContainerProps={{ mb: '$16' }}
              />
            )}

            {/* End Date */}
            {displayFieldsData?.absenceEndDate &&
              displayFieldsData.absenceEndDate !== 'DO_NOT_DISPLAY' && (
                <RHFDateField
                  name='absenceEndDate'
                  variant='medium'
                  label={t('services.endDate')}
                  placeholder={t('services.selectDate')}
                  disabled={!absenceStartDate}
                  endIcon={<OutlineDateCalendar color='#00A2A0' />}
                  LabelProps={{ color: '#7B7B7B' }}
                  ContainerProps={{ mb: '$16' }}
                  pickerProps={{
                    minimumDate: !!absenceStartDate
                      ? new Date(absenceStartDate)
                      : undefined,
                  }}
                  onChange={val => {
                    setValue('absenceEndDate', val, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }}
                />
              )}

            {!!absenceEndDate && (
              <TextField
                variant='medium'
                label={t('services.endDateDuration')}
                value={
                  isHourly
                    ? `${calculateHoursForDate(absenceEndDate)} ${t(
                        'services.hours'
                      )}`
                    : t('services.fullDay')
                }
                isDisabled
                LabelProps={{ color: '#7B7B7B' }}
                ContainerProps={{ mb: '$16' }}
              />
            )}

            {/* Duration and Balance Calculator */}
            <DurationAndBalanceCalculator
              personId={fusionUser?.personId}
              absenceTypeId={selectedAbsenceTypeId}
              legalEntityId={fusionUser?.legalEntityId}
              absenceStartDate={absenceStartDate}
              absenceEndDate={absenceEndDate}
              durationUOMCode={selectedAbsenceType?.durationUOMCode}
              startDateDuration={
                isHourly ? calculateHoursForDate(absenceStartDate) : '1'
              }
              endDateDuration={
                isHourly ? calculateHoursForDate(absenceEndDate) : '1'
              }
              showBalance={!!balanceData?.totalBalance}
            />
            {/* Comments */}
            {displayFieldsData?.comments &&
              displayFieldsData.comments !== 'DO_NOT_DISPLAY' && (
                <RHFTextArea
                  name='comments'
                  label={t('home.comments')}
                  LabelProps={{ color: '#7B7B7B' }}
                  placeholder={t('home.writeHere')}
                  ContainerProps={{ mb: '$16' }}
                />
              )}
            {/* Reason Selector */}
            <AbsenceReasonSelector
              name='reason'
              absenceTypeId={selectedAbsenceTypeId}
              isRequired={displayFieldsData?.reason === 'ENTRY_REQUIRED'}
            />
            {/* Dynamic Additional Fields */}
            {displayFieldsData?.additionFileds?.map(
              (field: AdditionalField) => (
                <DynamicAdditionalField key={field.fieldCode} field={field} />
              )
            )}
            {/* Attachments */}
            <LeaveRequestAttachmentPicker
              onFileChange={setSelectedFile}
              selectedFile={selectedFile}
              isEnabled={displayFieldsData?.attachments === 'ENABLE'}
            />
          </KeyboardAwareScrollView>

          <YStack gap='$12' mb={bottom + 10}>
            <FormSubmitter>
              <Button size='large' isLoading={isLoading}>
                {t('common.submit')}
              </Button>
            </FormSubmitter>
          </YStack>
        </YStack>
      </FormProvider>
    </YStack>
  );
};

export default LeaveRequest;
