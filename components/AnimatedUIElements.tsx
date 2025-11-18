import { ScrollView } from 'react-native';
import Animated from 'react-native-reanimated';
import { XStack, YStack } from 'tamagui';

export const AnimatedYStack = Animated.createAnimatedComponent(YStack);
export const AnimatedXStack = Animated.createAnimatedComponent(XStack);
export const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);
