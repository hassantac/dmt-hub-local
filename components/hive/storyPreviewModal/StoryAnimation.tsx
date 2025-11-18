import { FC, memo, ReactNode } from 'react';
import { Platform, StyleSheet } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { screenHeight, screenWidth } from 'utils/screenDimensions';

interface IAnimationProps {
  children: ReactNode;
  x: SharedValue<number>;
  index: number;
}

const StoryAnimation: FC<IAnimationProps> = ({ children, x, index }) => {
  const angle = Math.PI / 3;
  const ratio = Platform.OS === 'ios' ? 2 : 1.2;
  const offset = screenWidth * index;
  const inputRange = [offset - screenWidth, offset + screenWidth];
  const maskInputRange = [offset - screenWidth, offset, offset + screenWidth];

  const animatedStyle = useAnimatedStyle(() => {
    const translateX = interpolate(
      x.value,
      inputRange,
      [screenWidth / ratio, -screenWidth / ratio],
      Extrapolation.CLAMP
    );

    const rotateY = interpolate(
      x.value,
      inputRange,
      [angle, -angle],
      Extrapolation.CLAMP
    );

    const alpha = Math.abs(rotateY);
    const gamma = angle - alpha;
    const beta = Math.PI - alpha - gamma;
    const w =
      screenWidth / 2 - (screenWidth / 2) * (Math.sin(gamma) / Math.sin(beta));
    const translateX1 = rotateY > 0 ? w : -w;
    const left =
      Platform.OS === 'android'
        ? interpolate(
            rotateY,
            [-angle, -angle + 0.1, 0, angle - 0.1, angle],
            [0, 20, 0, -20, 0],
            Extrapolation.CLAMP
          )
        : 0;

    return {
      transform: [
        { perspective: screenWidth },
        { translateX },
        { rotateY: `${rotateY}rad` },
        { translateX: translateX1 },
      ],
      left,
    };
  });

  const maskAnimatedStyles = useAnimatedStyle(() => ({
    opacity: interpolate(
      x.value,
      maskInputRange,
      [0.5, 0, 0.5],
      Extrapolation.CLAMP
    ),
  }));

  return (
    <Animated.View
      style={[animatedStyle, AnimationStyles.container, AnimationStyles.cube]}
    >
      {children}
      <Animated.View
        style={[
          maskAnimatedStyles,
          AnimationStyles.absolute,
          { width: screenWidth, height: screenHeight },
        ]}
        pointerEvents='none'
      />
    </Animated.View>
  );
};

export default memo(StoryAnimation);

const AnimationStyles = StyleSheet.create({
  container: StyleSheet.absoluteFillObject,
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  cube: {
    justifyContent: 'center',
    backgroundColor: '#000',
  },
});
