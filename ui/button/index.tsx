// @ts-nocheck
import { FC } from 'react';
import { GetProps, styled, XStack } from 'tamagui';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';

export const StyledButton = styled(XStack, {
  name: 'Button',
  jc: 'center',
  ai: 'center',
  gap: '$4',

  variants: {
    variant: {
      default: {
        backgroundColor: '#f8f8f8',
        textAlign: 'center',
      },
      primary: {
        backgroundColor: '$primary',
        textAlign: 'center',
      },
      primaryBlue: {
        backgroundColor: '#3daeff',
        textAlign: 'center',
      },
      secondary: {
        backgroundColor: '$secondary',
        textAlign: 'center',
      },
      outlinedPrimary: {
        bw: '$1',
        boc: '$primary',
        backgroundColor: 'transparent',
        textAlign: 'center',
      },
      outlinedSecondary: {
        bw: '$1',
        boc: '$secondary',
        backgroundColor: 'transparent',
        textAlign: 'center',
      },

      danger: {
        backgroundColor: '#D20101',
        textAlign: 'center',
      },
      success: {
        backgroundColor: '#009560',
        textAlign: 'center',
      },
      outlinedWhite: {
        bw: '$1',
        boc: '#fff',
        backgroundColor: 'transparent',
        textAlign: 'center',
      },
    },
    size: {
      extraLarge: {
        height: 48,
        paddingVertical: 6,
        borderRadius: 100,
      },
      large: {
        height: 40,
        paddingVertical: 6,
        borderRadius: 100,
      },
      medium: {
        height: 36,
        paddingVertical: 6,
        borderRadius: 100,
      },
      small: {
        height: 34,
        paddingVertical: 5,
        borderRadius: 100,
      },
      xSmall: {
        height: 29,
        paddingVertical: 5,
        borderRadius: 100,
      },
    },
    fullWidth: {
      true: {
        width: '100%',
      },
    },
    disabled: {
      true: {
        opacity: 0.6,
      },
    },
  } as const,
});

export const StyledText = styled(Typography, {
  name: 'ButtonText',
  textAlign: 'center',

  variants: {
    variant: {
      default: {
        color: '#575757',
      },
      primary: {
        color: '#fff',
      },
      primaryBlue: {
        color: '#fff',
      },
      secondary: {
        color: '#fff',
      },
      outlinedPrimary: {
        color: '$primary',
      },
      outlinedSecondary: {
        color: '$secondary',
      },
      danger: {
        color: '#fff',
      },
      success: {
        color: '#fff',
      },
      outlinedWhite: {
        color: '#fff',
      },
    },
    sizeType: {
      extraLarge: {
        size: '$18',
        medium: true,
      },
      large: {
        size: '$16',
        medium: true,
      },
      medium: {
        size: '$14',
      },
      small: {
        size: '$12',
        semiBold: true,
      },
      xSmall: {
        size: '$12',
        medium: true,
      },
    },
  } as const,
});

type ButtonProps = GetProps<typeof StyledButton>;
type TextProps = GetProps<typeof StyledText>;

export interface ButtonPropTypes extends ButtonProps {
  labelProps?: Omit<TextProps, 'sizeType' | 'variant'>;
  icon?: () => JSX.Element;
  endIcon?: () => JSX.Element;
  isLoading?: boolean;
}

const Button: FC<ButtonPropTypes> = ({
  children,
  variant = 'primary',
  size = 'large',
  labelProps = {},
  isLoading = false,
  ...props
}) => {
  return (
    <StyledButton
      variant={variant}
      size={size}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {props.icon && <props.icon />}
      <StyledText sizeType={size} variant={variant} {...labelProps}>
        {children}
      </StyledText>
      {props.endIcon && <props.endIcon />}

      {isLoading && (
        <DefaultSpinner
          color={
            variant === 'outlinedPrimary'
              ? '#00A2A0'
              : variant === 'outlinedSecondary'
              ? '#FF9457'
              : 'white'
          }
        />
      )}
    </StyledButton>
  );
};

export default Button;
