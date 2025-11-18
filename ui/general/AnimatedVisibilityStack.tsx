import { AnimatedXStack } from 'components/AnimatedUIElements';
import { FC, ReactNode } from 'react';
import { useAnimatedKeyboard, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStackProps } from 'tamagui';

interface IPropsType {
  visibleWith?: 'keyboardVisible' | 'keyboardHide';
  ContainerProps?: XStackProps;
  children: ReactNode;
}

const AnimatedVisibilityStack: FC<IPropsType> = ({
  visibleWith = 'keyboardHide',
  ContainerProps = {},
  children,
}) => {
  const keyboard = useAnimatedKeyboard();
  const { bottom } = useSafeAreaInsets();

  const animatedStylesForKeyboard = useAnimatedStyle(() => {
    return {
      display: Boolean(keyboard.height.value > bottom) ? 'flex' : 'none',
    };
  }, []);
  const animatedStylesWithoutKeyboard = useAnimatedStyle(() => {
    return {
      display: Boolean(keyboard.height.value > bottom) ? 'none' : 'flex',
    };
  }, []);

  return (
    <AnimatedXStack
      style={
        visibleWith === 'keyboardHide'
          ? animatedStylesWithoutKeyboard
          : visibleWith === 'keyboardVisible'
          ? animatedStylesForKeyboard
          : null
      }
      {...ContainerProps}
    >
      {children}
    </AnimatedXStack>
  );
};

export default AnimatedVisibilityStack;
