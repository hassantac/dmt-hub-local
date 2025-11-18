import { FC } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import CoverImageUploader, {
  ICoverImagePropsType,
} from 'ui/forms/CoverImageUploader';

interface PropTypes
  extends Omit<
    ICoverImagePropsType,
    'errorMessage' | 'hasError' | 'value' | 'onImageSelect'
  > {
  name: string;
}

const RHFCoverImageUploader: FC<PropTypes> = ({ name, ...props }) => {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <CoverImageUploader
          {...props}
          value={field.value}
          onImageSelect={val => field.onChange(val)}
          hasError={!!error}
          errorMessage={error?.message}
        />
      )}
    />
  );
};

export default RHFCoverImageUploader;
