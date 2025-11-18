import { FC, ReactNode } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { XStack, XStackProps } from 'tamagui';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { BottomSheetTextInputProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetTextInput';
import i18n from 'utils/i18n';

interface PropTypes extends BottomSheetTextInputProps {
  ContainerProps?: XStackProps;
  name: string;
  defaultValue?: any;
  endIcon?: ReactNode;
  EndIconContainerProps?: XStackProps;
}

const RHFBottomSheetTextField: FC<PropTypes> = ({
  name,
  defaultValue,
  ContainerProps = {},
  endIcon,
  EndIconContainerProps = {},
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
        <XStack
          f={1}
          bg={!!error ? 'rgba(255, 0, 0, 0.15)' : 'transparent'}
          position='relative'
          paddingEnd={!!endIcon ? '$52' : 'unset'}
          {...ContainerProps}
        >
          <BottomSheetTextInput
            placeholderTextColor='#898989'
            textAlign={i18n.language === 'ar' ? 'right' : 'left'}
            style={{
              fontSize: 16,
              color: '#00A2A0',
              width: '100%',
            }}
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            {...props}
          />
          {!!endIcon && (
            <XStack
              position='absolute'
              top='$0'
              bottom='$0'
              right='$0'
              alignItems='center'
              justifyContent='center'
              zi={2}
              width={52}
              {...EndIconContainerProps}
            >
              {endIcon}
            </XStack>
          )}
        </XStack>
      )}
    />
  );
};

export default RHFBottomSheetTextField;
