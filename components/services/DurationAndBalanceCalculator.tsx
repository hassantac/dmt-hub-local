import React, { useEffect } from 'react';
import { YStack } from 'tamagui';
import { useTranslation } from 'react-i18next';
import moment from 'moment';
import Typography from 'ui/typography';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import useCalculateDuration from 'hooks/useCalculateDuration';
import useLoadProjectBalance from 'hooks/useLoadProjectBalance';

interface DurationAndBalanceCalculatorProps {
  personId?: number;
  absenceTypeId?: string;
  legalEntityId?: number;
  absenceStartDate?: string;
  absenceEndDate?: string;
  durationUOMCode?: string;
  startDateDuration?: string;
  endDateDuration?: string;
  showBalance?: boolean;
}

const DurationAndBalanceCalculator: React.FC<
  DurationAndBalanceCalculatorProps
> = ({
  personId,
  absenceTypeId,
  legalEntityId,
  absenceStartDate,
  absenceEndDate,
  durationUOMCode,
  startDateDuration,
  endDateDuration,
  showBalance = true,
}) => {
  const { t } = useTranslation();

  // Helper function to check if a date is a weekend
  const isWeekend = (dateString: string): boolean => {
    if (!dateString) return false;
    const date = moment(dateString);
    const dayOfWeek = date.day();
    // 0 = Sunday, 6 = Saturday
    return dayOfWeek === 0 || dayOfWeek === 6;
  };

  // Check if either date is a weekend
  const hasWeekendDate =
    durationUOMCode !== 'C' &&
    (isWeekend(absenceStartDate || '') || isWeekend(absenceEndDate || ''));

  // Calculate duration - only if no weekend dates
  const { durationData, isLoadingDuration } = useCalculateDuration({
    personId: hasWeekendDate ? undefined : personId,
    absenceTypeId: hasWeekendDate ? undefined : absenceTypeId,
    startDateTime:
      absenceStartDate && !hasWeekendDate
        ? `${moment(absenceStartDate).format('YYYY-MM-DD')}T00:00:00`
        : '',
    endDateTime:
      absenceEndDate && !hasWeekendDate
        ? `${moment(absenceEndDate).format('YYYY-MM-DD')}T23:59:59`
        : '',
    uom: hasWeekendDate ? undefined : durationUOMCode,
  });

  // Load project balance
  const { loadProjectBalance, projectBalanceData, isLoadingBalance } =
    useLoadProjectBalance();

  // Trigger balance calculation when duration is available (only if showBalance is true)
  useEffect(() => {
    if (
      showBalance &&
      !hasWeekendDate &&
      durationData &&
      personId &&
      absenceTypeId &&
      legalEntityId &&
      absenceStartDate &&
      absenceEndDate &&
      durationUOMCode &&
      startDateDuration &&
      endDateDuration
    ) {
      const startDate = moment(absenceStartDate).format('YYYY-MM-DD');
      const endDate = moment(absenceEndDate).format('YYYY-MM-DD');

      loadProjectBalance({
        absenceTypeId: parseInt(absenceTypeId),
        personId,
        legalEntityId,
        duration: durationData.duration,
        startDate,
        startTime: '00:00',
        startDateDuration: startDateDuration,
        endDate,
        endTime: '23:59',
        endDateDuration: endDateDuration,
        uom: durationUOMCode,
      });
    }
  }, [
    showBalance,
    hasWeekendDate,
    durationData,
    personId,
    absenceTypeId,
    legalEntityId,
    absenceStartDate,
    absenceEndDate,
    durationUOMCode,
    loadProjectBalance,
    startDateDuration,
    endDateDuration,
  ]);

  if (!durationData) {
    return null;
  }

  return (
    <YStack gap='$16' mb='$16'>
      {/* Duration Display */}
      {durationData && (
        <YStack gap='$8'>
          <Typography size='$16' fontWeight={400} col='#7B7B7B'>
            {t('services.duration')}
          </Typography>
          <YStack bg='#F8F8F8' py='$16' px='$12' gap='$4' br='$2' f={1}>
            {isLoadingDuration ? (
              <DefaultSpinner />
            ) : durationData ? (
              <Typography size='$14' medium col='#838383'>
                {durationData.totalDuration}{' '}
                {durationUOMCode === 'D' || durationUOMCode === 'C'
                  ? t('message.days')
                  : durationUOMCode === 'H'
                  ? t('services.hours')
                  : ''}
              </Typography>
            ) : null}
          </YStack>
        </YStack>
      )}

      {/* Projected Balance Display - only show if showBalance is true */}
      {showBalance && projectBalanceData && (
        <YStack gap='$8'>
          <Typography size='$16' fontWeight={400} col='#7B7B7B'>
            {t('services.projectedBalance')}
          </Typography>
          <YStack bg='#F8F8F8' py='$16' px='$12' gap='$4' br='$2' f={1}>
            {isLoadingBalance ? (
              <DefaultSpinner />
            ) : (
              <Typography size='$14' medium col='#838383'>
                {projectBalanceData.formattedBalance}
              </Typography>
            )}
          </YStack>
        </YStack>
      )}
    </YStack>
  );
};

export default DurationAndBalanceCalculator;
