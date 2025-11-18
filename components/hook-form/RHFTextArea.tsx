import { FC } from 'react';
import TextArea, { ITextAreaProps } from 'ui/forms/TextArea';
import { Controller, useFormContext } from 'react-hook-form';

interface PropTypes extends Omit<ITextAreaProps, 'errorMessage' | 'hasError'> {
  name: string;
  defaultValue?: any;
}

const RHFTextArea: FC<PropTypes> = ({ name, defaultValue, ...props }) => {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue ?? ''}
      render={({ field, fieldState: { error } }) => (
        <TextArea
          {...props}
          {...field}
          onChangeText={txt => field.onChange(txt)}
          hasError={!!error}
          errorMessage={error?.message ?? ''}
        />
      )}
    />
  );
};

export default RHFTextArea;
