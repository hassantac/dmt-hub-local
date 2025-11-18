import React from 'react';
import useAbsenceTypes from 'hooks/useAbsenceTypes';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import { useTranslation } from 'react-i18next';
import { AbsenceType } from 'types & schemas/leaveRequests/leaveRequests.types';
import useFusionSelfDetail from 'hooks/useFusionSelfDetail';
import useFusionEmployeeInfo from 'hooks/useFusionEmployeeInfo';

interface AbsenceTypeSelectorProps {
  name: string;
  onAbsenceTypeChange?: (absenceType: AbsenceType | null) => void;
}

const AbsenceTypeSelector: React.FC<AbsenceTypeSelectorProps> = ({
  name,
  onAbsenceTypeChange,
}) => {
  const { t } = useTranslation();
  const { fusionSelfDetail } = useFusionSelfDetail();
  const { fusionUser } = useFusionEmployeeInfo(
    fusionSelfDetail?.personNumber as number
  );
  const { absenceTypesList, isLoading } = useAbsenceTypes(fusionUser?.personId);

  return (
    <RHFSelectField
      name={name}
      variant='medium'
      label={t('services.absenceType')}
      placeholder={t('common.pleaseSelect')}
      optionWindowTitle={t('services.selectAbsenceType')}
      options={absenceTypesList}
      isLoading={isLoading}
      onChange={value => {
        const selectedOption = absenceTypesList.find(
          option => option.value === value
        );
        const selectedType = selectedOption?.data as AbsenceType;
        onAbsenceTypeChange?.(selectedType || null);
      }}
      LabelProps={{ color: '#7B7B7B' }}
      ContainerProps={{ mb: '$16' }}
    />
  );
};

export default AbsenceTypeSelector;
