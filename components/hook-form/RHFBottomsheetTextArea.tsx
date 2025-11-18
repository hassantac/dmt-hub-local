import { FC } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import BottomSheetTextArea, {
  BottomSheetTextfieldPropTypes,
} from 'ui/forms/BottomSheetTextArea';

interface PropTypes
  extends Omit<BottomSheetTextfieldPropTypes, 'errorMessage' | 'hasError'> {
  name: string;
  defaultValue?: any;
}

const RHFBottomSheetTextArea: FC<PropTypes> = ({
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
        <BottomSheetTextArea
          {...props}
          placeholderTextColor='#898989'
          style={{ fontSize: 16, color: '#00A2A0' }}
          value={value}
          onBlur={onBlur}
          onChangeText={onChange}
          hasError={!!error}
          errorMessage={error?.message}
        />
      )}
    />
  );
};

export default RHFBottomSheetTextArea;
