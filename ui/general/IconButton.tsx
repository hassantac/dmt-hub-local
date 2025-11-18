import { FC } from "react";
import { GetProps, styled, XStack } from 'tamagui';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

export const StyledButton = styled(XStack, {
  name: 'IconButton',
  jc: 'center',
  ai: 'center',
  bg: '$gray/100',
  borderRadius: 8,

  variants: {
    size: {
      xLarge: {
        height: 48,
        width: 48,
        p: 4,
      },
      large: {
        height: 40,
        width: 40,
        p: 4,
      },
      medium: {
        height: 36,
        width: 36,
        p: 4,
      },
      small: {
        height: 32,
        width: 32,
        p: 4,
      },
      xSmall: {
        height: 24,
        width: 24,
        p: 2,
      },
    },
    rounded: {
      true: {
        borderRadius: 100,
      },
    },
    disabled: {
      true: {
        opacity: 0.6,
      },
    },
  } as const,
});

type ButtonProps = GetProps<typeof StyledButton>;

export interface IconButtonPropTypes extends ButtonProps {
  icon?: () => JSX.Element;
  isLoading?: boolean;
}

const IconButton: FC<IconButtonPropTypes> = ({
  size = "large",
  isLoading = false,
  ...props
}) => {
  return (
    <StyledButton size={size} disabled={isLoading || props.disabled} {...props}>
      {isLoading && (
        <DefaultSpinner
          size={size === 'xSmall' ? 15 : size === 'small' ? 20 : 30}
        />
      )}
      {!isLoading && props.icon && <props.icon />}
    </StyledButton>
  );
};

export default IconButton;
