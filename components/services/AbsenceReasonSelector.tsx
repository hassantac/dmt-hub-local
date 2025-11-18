import React from 'react';
import useAbsenceReasons from 'hooks/useAbsenceReasons';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import { useTranslation } from 'react-i18next';

interface AbsenceReasonSelectorProps {
  name: string;
  absenceTypeId?: string;
  isRequired?: boolean;
}

const AbsenceReasonSelector: React.FC<AbsenceReasonSelectorProps> = ({
  name,
  absenceTypeId,
  isRequired = false,
}) => {
  const { t } = useTranslation();
  const { reasonsList, isLoading } = useAbsenceReasons(
    isRequired ? absenceTypeId : undefined
  );

  if (!absenceTypeId || !isRequired) {
    return null;
  }

  return (
    <RHFSelectField
      name={name}
      variant='medium'
      label={t('services.reason')}
      placeholder={t('common.pleaseSelect')}
      optionWindowTitle={t('services.selectReason')}
      options={reasonsList}
      isLoading={isLoading}
      LabelProps={{ color: '#7B7B7B' }}
      ContainerProps={{ mb: '$16' }}
    />
  );
};

export default AbsenceReasonSelector;
