import { FC } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Input, InputProps } from 'tamagui';

interface PropTypes extends InputProps {
  name: string;
  defaultValue?: any;
}

const RHFTransparentTextfield: FC<PropTypes> = ({
  name,
  defaultValue,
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
        <Input
          unstyled
          f={1}
          placeholderTextColor='#595959'
          size='$16'
          col='$primary'
          h='100%'
          bg={!!error ? 'rgba(255, 0, 0, 0.15)' : 'transparent'}
          {...props}
          value={value}
          onBlur={onBlur}
          onChangeText={onChange}
        />
      )}
    />
  );
};

export default RHFTransparentTextfield;
