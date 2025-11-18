import { FC } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import MentionTextField, {
  MentionTextfieldPropTypes,
} from 'ui/forms/MentionTextField.tsx';

interface PropTypes
  extends Omit<
    MentionTextfieldPropTypes,
    'errorMessage' | 'hasError' | 'value' | 'onChange'
  > {
  onChange?: (val: string) => void;
  value?: string;
  name: string;
  defaultValue?: any;
}

const RHFMentionField: FC<PropTypes> = ({ name, defaultValue, ...props }) => {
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
        <MentionTextField
          {...props}
          value={value}
          onBlur={onBlur}
          onChange={text => {
            onChange(text);
            if (!!props?.onChange) {
              props?.onChange(text);
            }
          }}
          hasError={!!error}
          errorMessage={error?.message ?? ''}
        />
      )}
    />
  );
};

export default RHFMentionField;
