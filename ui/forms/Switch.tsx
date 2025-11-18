import { FC, useRef, useState } from 'react';
import { I18nManager } from 'react-native';
import { GetProps, Switch as TamagSwitch, styled } from 'tamagui';

export const StyledSwitch = styled(TamagSwitch, {
  variants: {
    checked: {
      true: {
        backgroundColor: '$primary',
        borderColor: '$primary',
        outlineColor: 'transparent',
      },
      false: {
        backgroundColor: '#B8D9F8',
        borderColor: '#B8D9F8',
        outlineColor: 'transparent',
      },
    },
  } as const,
});

export const StyledThumb = styled(TamagSwitch.Thumb, {
  backgroundColor: '#fff',
});

type SwitchProps = GetProps<typeof StyledSwitch>;

const Switch: FC<SwitchProps> = ({ size = '$30', ...props }) => {
  const initialChecked = useRef(props?.checked).current;
  const [thumbWidth, setThumbWidth] = useState(20);
  const [trackWidth, setTrackWidth] = useState(20);
  const isChecked = props.checked;

  const distance = trackWidth - thumbWidth - 4;

  // Calculate x based on RTL and checked state
  const getXPosition = () => {
    if (I18nManager.isRTL) {
      if (initialChecked) {
        return isChecked ? -distance : 0;
      }
      return isChecked ? 0 : -distance;
    } else {
      if (initialChecked) {
        return isChecked ? 0 : -distance;
      }
      return isChecked ? distance : 0;
    }
  };

  const x = getXPosition();

  return (
    <StyledSwitch
      {...props}
      size={size}
      onLayout={e => setTrackWidth(e?.nativeEvent?.layout?.width)}
    >
      <StyledThumb
        animation='quick'
        checked={isChecked}
        onLayout={e => setThumbWidth(e?.nativeEvent?.layout?.width)}
        x={x}
      />
    </StyledSwitch>
  );
};

export default Switch;
