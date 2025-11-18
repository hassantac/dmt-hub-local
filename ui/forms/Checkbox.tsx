import { FC, memo } from 'react';
import { Path, Svg } from 'react-native-svg';
import { GetProps, Checkbox as TamagCheckbox, styled } from 'tamagui';

export const StyledCheckbox = styled(TamagCheckbox, {
  width: '$18',
  height: '$18',
  borderRadius: '$1',
  ai: 'center',
  jc: 'center',
  boc: '$gray/200',
  bw: '$1',
  bg: 'transparent',

  variants: {
    variant: {
      primary: {
        bg: '$primary',
        boc: '$primary',
      },
      secondary: {
        bg: '$secondary',
        boc: '$secondary',
      },
      success: {
        bg: '#009560',
        boc: '#009560',
      },
      disabled: {
        bg: '$gray/100',
        boc: '$gray/100',
      },
    },
    // checked: {
    //   false: {
    //     boc: '$primary',
    //     bg: 'transparent',
    //   },
    // },
  } as const,
});

type SwitchProps = GetProps<typeof StyledCheckbox>;

const Checkbox: FC<SwitchProps> = ({
  checked = false,
  variant = 'primary',
  ...props
}) => {
  return (
    <StyledCheckbox
      {...props}
      unstyled
      variant={variant}
      checked={checked}
      {...(checked ? {} : { boc: '$primary', bg: 'transparent' })}
    >
      <TamagCheckbox.Indicator>
        {checked && <CheckIcon />}
      </TamagCheckbox.Indicator>
    </StyledCheckbox>
  );
};

export default memo(Checkbox);

export const CheckIcon = () => (
  <Svg width={14} height={11} viewBox='0 0 14 11' fill='none'>
    <Path
      fillRule='evenodd'
      clipRule='evenodd'
      d='M5.02876 7.49405L12.1993 0.323486L13.6135 1.7377L5.02876 10.3225L0.382812 5.67654L1.79703 4.26232L5.02876 7.49405Z'
      fill='white'
    />
  </Svg>
);
