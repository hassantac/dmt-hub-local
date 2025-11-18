import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { BottomSheetTextInputProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetTextInput';
import { isArray, isEmpty } from 'lodash';
import { FC, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { XStack, YStackProps, YStack, Circle, XStackProps } from 'tamagui';
import Typography, { TypographyProps } from 'ui/typography';
import i18n from 'utils/i18n';

export interface BottomSheetTextfieldPropTypes extends BottomSheetTextInputProps {
  hasError?: boolean;
  label?: string;
  isRequired?: boolean;
  errorMessage?: string;
  LabelProps?: TypographyProps;
  ContainerProps?: YStackProps;
  endIcon?: ReactNode;
  EndIconContainerProps?: XStackProps;
}

const BottomSheetTextArea: FC<BottomSheetTextfieldPropTypes> = ({
  hasError,
  label,
  errorMessage,
  placeholder,
  isRequired,
  LabelProps = {},
  ContainerProps = {},
  style = {},
  endIcon,
  EndIconContainerProps = {},
  ...props
}) => {
  const [t] = useTranslation();

  const passedStyle =
    !isEmpty(style) && !isArray(style) && !!style && typeof style === 'object'
      ? style
      : {};
  return (
    <YStack width='100%' {...ContainerProps}>
      {label && (
        <XStack ai='flex-start'>
          <Typography size='$16' medium mb='$8' {...LabelProps}>
            {label}
          </Typography>
          {isRequired && <Circle h='$4' w='$4' bg='red' ml='$2' />}
        </XStack>
      )}
      <XStack
        width='100%'
        position='relative'
        minHeight='$131'
        bw='$1'
        boc={hasError ? 'red' : '#E8E8E8'}
        br='$4'
        py='$12'
        px='$17'
      >
        <BottomSheetTextInput
          placeholder={placeholder}
          placeholderTextColor='#898989'
          textAlignVertical='top'
          multiline
          numberOfLines={4}
          textAlign={i18n.language === 'ar' ? 'right' : 'left'}
          {...props}
          style={{
            fontSize: 16,
            color: '#00A2A0',
            height: '100%',
            flex: 1,
            width: '100%',
            ...passedStyle,
          }}
        />
        {!!endIcon && (
          <XStack
            position='absolute'
            py='$6'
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
      {hasError && !!errorMessage && (
        <Typography col='red' fontSize='$12' ml='$10'>
          {t(errorMessage)}
        </Typography>
      )}
    </YStack>
  );
};

export default BottomSheetTextArea;
