import React from 'react';
import { YStack } from 'tamagui';
import Typography from 'ui/typography';
import { useTranslation } from 'react-i18next';
import { AbsenceBalance } from 'types & schemas/leaveRequests/leaveRequests.types';

interface AbsenceBalanceDisplayProps {
  balanceData?: AbsenceBalance;
}

const AbsenceBalanceDisplay: React.FC<AbsenceBalanceDisplayProps> = ({
  balanceData,
}) => {
  const { t } = useTranslation();

  if (!balanceData?.totalBalance) {
    return null;
  }

  return (
    <YStack gap='$8' mb='$16'>
      <Typography size='$16' fontWeight={400} col='#7B7B7B'>
        {t('services.absenceTypeBalance')}
      </Typography>
      <YStack bg='#F8F8F8' py='$16' px='$12' gap='$4' br='$2' f={1}>
        <Typography size='$14' medium col='#838383'>
          {balanceData?.totalBalance || '0 Days'}
        </Typography>
      </YStack>
    </YStack>
  );
};

export default AbsenceBalanceDisplay;
