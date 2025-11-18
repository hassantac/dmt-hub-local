import { FC } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import SelectField, { SelectFieldPropTypes } from 'ui/forms/SelectField';

interface PropTypes
  extends Omit<SelectFieldPropTypes, 'errorMessage' | 'hasError' | 'value'> {
  name: string;
  defaultValue?: any;
}

const RHFSelectField: FC<PropTypes> = ({
  name,
  defaultValue,
  onChange,
  ...props
}) => {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue ?? ''}
      render={({ field, fieldState: { error } }) => (
        <SelectField
          {...props}
          {...field}
          onChange={val => {
            field.onChange(val);
            if (!!onChange) {
              onChange(val);
            }
          }}
          hasError={!!error}
          errorMessage={error?.message ?? ''}
        />
      )}
    />
  );
};

export default RHFSelectField;
