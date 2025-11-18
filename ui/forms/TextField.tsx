import { FC, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  GetProps,
  Input,
  XStack,
  styled,
  YStackProps,
  YStack,
  Circle,
  XStackProps,
} from 'tamagui';
import Typography, { TypographyProps } from 'ui/typography';
import i18n from 'utils/i18n';

export const StyledInput = styled(Input, {
  width: '100%',
  borderWidth: '$1',
  borderStyle: 'solid',
  borderRadius: '$3',
  fontWeight: '400',
  color: '$primary',
  backgroundColor: '#fff',
  borderColor: '#D9D9D9',
  placeholderTextColor: '#595959',

  variants: {
    variant: {
      large: {
        fontSize: '$16',
        height: '$52',
        paddingVertical: '$6',
      },
      medium: {
        fontSize: '$14',
        height: '$40',
        paddingVertical: '$6',
      },
    },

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
    hasStartIcon: {
      true: {
        paddingLeft: '$52',
      },
      false: {
        paddingLeft: '$14',
      },
    },
    hasEndIcon: {
      true: {
        paddingRight: '$52',
      },
      false: {
        paddingRight: '$14',
      },
    },
  } as const,
});

export type InputProps = GetProps<typeof StyledInput>;

export interface TextfieldPropTypes extends InputProps {
  endIcon?: ReactNode;
  startIcon?: ReactNode;
  EndIconContainerProps?: XStackProps;
  StartIconContainerProps?: XStackProps;
  label?: string;
  isRequired?: boolean;
  errorMessage?: string;
  LabelProps?: TypographyProps;
  ContainerProps?: YStackProps;
}

const TextField: FC<TextfieldPropTypes> = ({
  variant = 'large',
  label,
  errorMessage,
  isDisabled,
  hasError,
  endIcon,
  startIcon,
  placeholder,
  isRequired,
  LabelProps = {},
  ContainerProps = {},
  EndIconContainerProps = {},
  StartIconContainerProps = {},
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
        {!!startIcon && (
          <XStack
            position='absolute'
            top='$0'
            bottom='$0'
            left='$0'
            zi={2}
            alignItems='center'
            justifyContent='center'
            width={52}
            {...StartIconContainerProps}
          >
            {startIcon}
          </XStack>
        )}
        <StyledInput
          variant={variant}
          isDisabled={isDisabled}
          editable={!isDisabled}
          hasError={hasError}
          unstyled
          placeholder={placeholder ?? ''}
          {...props}
          hasEndIcon={!!endIcon}
          hasStartIcon={!!startIcon}
          ta={i18n.language === 'ar' ? 'right' : 'left'}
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
      {hasError && !!errorMessage && (
        <Typography col='red' fontSize='$12' ml='$10'>
          {t(errorMessage)}
        </Typography>
      )}
    </YStack>
  );
};

export default TextField;
