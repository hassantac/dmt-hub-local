import { FC, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  GetProps,
  styled,
  YStackProps,
  YStack,
  TextArea as TamagTextArea,
  XStack,
  Circle,
  XStackProps,
} from 'tamagui';
import Typography, { TypographyProps } from 'ui/typography';
import i18n from 'utils/i18n';

export const StyledInput = styled(TamagTextArea, {
  width: '100%',
  borderWidth: '$1',
  borderStyle: 'solid',
  borderRadius: '$3',
  fontWeight: '400',
  fontSize: '$14',
  color: '$primary',
  backgroundColor: '#fff',
  borderColor: '#D9D9D9',
  padding: '$16',
  minHeight: '$96',
  placeholderTextColor: '#595959',

  variants: {
    isDisabled: {
      true: {
        borderColor: '$gray/200',
        color: '$gray/200',
      },
    },
    hasError: {
      true: {
        borderColor: 'red',
      },
    },
  } as const,
});

type InputProps = GetProps<typeof StyledInput>;

export interface ITextAreaProps extends InputProps {
  endIcon?: ReactNode;
  EndIconContainerProps?: XStackProps;
  label?: string;
  isRequired?: boolean;
  errorMessage?: string;
  LabelProps?: TypographyProps;
  ContainerProps?: YStackProps;
}

const TextArea: FC<ITextAreaProps> = ({
  endIcon,
  EndIconContainerProps = {},
  label,
  errorMessage,
  isDisabled,
  hasError,
  placeholder,
  isRequired,
  numberOfLines = 4,
  LabelProps = {},
  ContainerProps = {},
  ...props
}) => {
  const [t] = useTranslation();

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
      <XStack width='100%' position='relative'>
        <StyledInput
          isDisabled={isDisabled}
          editable={!isDisabled}
          hasError={hasError}
          numberOfLines={numberOfLines}
          placeholder={placeholder ?? ''}
          unstyled
          {...props}
          textAlignVertical='top'
          scrollEnabled
          textAlign={i18n.language === 'ar' ? 'right' : 'left'}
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

export default TextArea;
