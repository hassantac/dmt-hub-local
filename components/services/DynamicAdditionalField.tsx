import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { YStack } from 'tamagui';
import Typography from 'ui/typography';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import RHFTextfield from 'components/hook-form/RHFTextfield';
import RHFDateField from 'components/hook-form/RHFDateField';
import RadioGroupField from 'ui/forms/RadioGroupField';
import useDisplayFieldValues from 'hooks/useDisplayFieldValues';
import useDependentDisplayFieldValues from 'hooks/useDependentDisplayFieldValues';
import { AdditionalField } from 'types & schemas/leaveRequests/leaveRequests.types';
import { useTranslation } from 'react-i18next';

interface DynamicAdditionalFieldProps {
  field: AdditionalField;
}

const DynamicAdditionalField: React.FC<DynamicAdditionalFieldProps> = ({
  field,
}) => {
  const { t } = useTranslation();
  const { control, watch } = useFormContext();

  // Watch for dependent field changes
  const dependentValue = field.dependsOnAttribute
    ? watch(`additionalFields.${field.dependsOnAttribute}`)
    : null;

  // Get field options based on whether it's dependent or not
  const {
    fieldValuesList: independentOptions,
    isLoading: independentOptionsLoading,
  } = useDisplayFieldValues(
    field.controlType === 'choice' &&
      !field.dependsOnAttribute &&
      field?.updateable
      ? field.valueSetInfo
      : undefined
  );

  const {
    dependentFieldValuesList: dependentOptions,
    isLoading: dependentOptionsLoading,
  } = useDependentDisplayFieldValues(
    field.controlType === 'choice' &&
      field.dependsOnAttribute &&
      field?.updateable
      ? field.valueSetInfo
      : undefined,
    dependentValue
  );

  // Don't render if updateable is false
  if (!field.updateable) {
    return null;
  }

  const renderField = () => {
    switch (field.controlType) {
      case 'choice':
        return (
          <>
            {field.dependsOnAttribute && !dependentOptions?.length ? (
              <></>
            ) : (
              <RHFSelectField
                name={`additionalFields.${field.fieldCode}`}
                variant='medium'
                label={field.title}
                placeholder={t('common.pleaseSelect')}
                optionWindowTitle={field.title}
                options={
                  field.dependsOnAttribute
                    ? dependentOptions
                    : independentOptions
                }
                isLoading={independentOptionsLoading || dependentOptionsLoading}
                LabelProps={{ color: '#7B7B7B' }}
                ContainerProps={{ mb: '$16' }}
              />
            )}
          </>
        );

      case 'text':
        return (
          <RHFTextfield
            name={`additionalFields.${field.fieldCode}`}
            variant='medium'
            label={field.title}
            placeholder={field.description}
            LabelProps={{ color: '#7B7B7B' }}
            ContainerProps={{ mb: '$16' }}
          />
        );

      case 'date':
        return (
          <RHFDateField
            name={`additionalFields.${field.fieldCode}`}
            variant='medium'
            label={field.title}
            placeholder={t('services.selectDate')}
            LabelProps={{ color: '#7B7B7B' }}
            ContainerProps={{ mb: '$16' }}
          />
        );

      case 'radio':
        return (
          <Controller
            name={`additionalFields.${field.fieldCode}`}
            control={control}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <YStack gap='$8' mb='$16'>
                <Typography size='$16' fontWeight={400} col='#7B7B7B'>
                  {field.title}
                </Typography>
                <RadioGroupField
                  value={value || ''}
                  options={[
                    { value: 'Y', label: t('common.yes') },
                    { value: 'N', label: t('common.no') },
                  ]}
                  onPressOption={onChange}
                />
                {!!error && !!error?.message && (
                  <Typography col='red' fontSize='$12' ml='$10'>
                    {t(error?.message)}
                  </Typography>
                )}
              </YStack>
            )}
          />
        );

      default:
        return null;
    }
  };

  return renderField();
};

export default DynamicAdditionalField;
