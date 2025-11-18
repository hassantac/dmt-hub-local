import { FC, PropsWithChildren } from 'react';
import { FontSizeTokens, GetProps, styled, Text } from 'tamagui';

const TypographyCore = styled(Text, {
  fontWeight: '400',
  col: 'black',
  textAlign: 'left',

  variants: {
    medium: {
      true: {
        fontWeight: '500',
      },
    },
    semiBold: {
      true: {
        fontWeight: '600',
      },
    },
    bold: {
      true: {
        fontWeight: '700',
      },
    },
  } as const,
});

export const TypographyText = styled(Text, {
  fontWeight: '400',
  col: 'black',
  textAlign: 'left',

  variants: {
    medium: {
      true: {
        fontWeight: '500',
      },
    },
    semiBold: {
      true: {
        fontWeight: '600',
      },
    },
    bold: {
      true: {
        fontWeight: '700',
      },
    },
  } as const,
});

export type TypographyCoreProps = GetProps<typeof TypographyCore>;
export type TypographyTextProps = GetProps<typeof TypographyText>;

export interface TypographyPropsWithSize extends PropsWithChildren {
  size?: FontSizeTokens;
}

export type TypographyProps = TypographyPropsWithSize & TypographyCoreProps;

const Typography: FC<TypographyProps> = ({ children, size, ...props }) => {
  return (
    <TypographyCore fontSize={size} {...props}>
      {children}
    </TypographyCore>
  );
};

export default Typography;
