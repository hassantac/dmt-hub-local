import { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import BottomSheet from '@gorhom/bottom-sheet';
import { zodResolver } from '@hookform/resolvers/zod';
import { OutlineDateCalendar } from 'assets/icons';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import RHFDateField from 'components/hook-form/RHFDateField';
import useDeepCompareEffect from 'hooks/useDeepCompareEffect';
import moment from 'moment';
import { FC, RefObject } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Portal, XStack, YStack } from 'tamagui';
import { reportFormSchema } from 'types & schemas/report/report.schemas';
import { IReportFormType } from 'types & schemas/report/report.types';
import Button from 'ui/button';
import SelectField from 'ui/forms/SelectField';
import Typography from 'ui/typography';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
  filterData: IReportFormType;
  onGenerateReport: (val: IReportFormType) => void;
};

const ReportDetailSheet: FC<IPropsType> = ({
  bottomSheetRef,
  filterData,
  onGenerateReport,
}) => {
  const { bottom } = useSafeAreaInsets();

  const methods = useForm<IReportFormType>({
    resolver: zodResolver(reportFormSchema),
    defaultValues: {
      startDate: '',
      endDate: '',
    },
  });

  const { handleSubmit, reset, watch } = methods;

  const startDate = watch('startDate');

  useDeepCompareEffect(() => {
    reset({
      startDate: moment(filterData?.startDate).toISOString(),
      endDate: moment(filterData?.endDate).toISOString(),
    });
  }, [filterData]);

  const onSubmit = async (data: IReportFormType) => {
    onGenerateReport({
      startDate: moment(data?.startDate).format('YYYY-MM-DD'),
      endDate: moment(data?.endDate).format('YYYY-MM-DD'),
    });
    setTimeout(() => {
      bottomSheetRef.current?.close();
    }, 0);
  };
  const [t] = useTranslation();

  return (
    <Portal zi='$1'>
      <BottomSheet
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
          />
        )}
        index={-1}
        containerStyle={{
          borderRadius: 0,
        }}
        ref={bottomSheetRef}
        snapPoints={[470]}
        enablePanDownToClose={true}
      >
        <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
          <YStack p='$16' pb={bottom} f={1}>
            <XStack ai='center' gap='$10'>
              <Typography size='$18' medium>
                {t('services.enterReport')}
              </Typography>
            </XStack>
            <KeyboardAwareScrollView
              contentContainerStyle={{ flexGrow: 1, marginTop: 18 }}
            >
              <SelectField
                value='Employee Daily Report'
                disabled
                onChange={() => {}}
                label={t('services.report')}
                placeholder={t('common.pleaseSelect')}
                optionWindowTitle={t('services.selectReport')}
                options={[
                  {
                    value: 'Employee Daily Report',
                    label: t('services.employeeDaily'),
                  },
                ]}
                LabelProps={{ size: '$14' }}
                ContainerProps={{ mb: '$20' }}
              />
              <RHFDateField
                name='startDate'
                label={t('services.startDate')}
                placeholder={t('services.selectStartDate')}
                endIcon={<OutlineDateCalendar />}
                LabelProps={{ size: '$14' }}
                ContainerProps={{ mb: '$20' }}
              />
              <RHFDateField
                name='endDate'
                label={t('services.endDate')}
                placeholder={t('services.selectEndDate')}
                pickerProps={{
                  minimumDate: new Date(startDate),
                }}
                endIcon={<OutlineDateCalendar />}
                LabelProps={{ size: '$14' }}
                ContainerProps={{ mb: '$20' }}
              />
            </KeyboardAwareScrollView>
            <FormSubmitter>
              <Button mb='$16' size='large'>
                {t('services.generate')}
              </Button>
            </FormSubmitter>
          </YStack>
        </FormProvider>
      </BottomSheet>
    </Portal>
  );
};

export default ReportDetailSheet;
