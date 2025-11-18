import { FC } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import TextField, { TextfieldPropTypes } from 'ui/forms/TextField';
import i18n from 'utils/i18n';

interface PropTypes
  extends Omit<TextfieldPropTypes, 'errorMessage' | 'hasError'> {
  name: string;
  defaultValue?: any;
  disableDecimalNumbers?: boolean;
}

const RHFTextfield: FC<PropTypes> = ({
  name,
  defaultValue,
  disableDecimalNumbers = false,
  ...props
}) => {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue ?? ''}
      render={({
        field: { onChange, onBlur, value },
        fieldState: { error },
      }) => (
        <TextField
          {...props}
          value={value}
          onBlur={onBlur}
          onChangeText={text => {
            if (disableDecimalNumbers) {
              if (/^[0-9]*$/.test(text) || text === '') {
                onChange(text);
                if (!!props?.onChangeText) {
                  props.onChangeText(text);
                }
              }
            } else {
              onChange(text);
              if (!!props?.onChangeText) {
                props.onChangeText(text);
              }
            }
          }}
          hasError={!!error}
          errorMessage={error?.message ?? ''}
          ta={i18n.language === 'ar' ? 'right' : 'left'}
        />
      )}
    />
  );
};

export default RHFTextfield;
