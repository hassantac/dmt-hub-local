import { FC } from 'react';
import {
  runOnUI,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import { XStack, XStackProps } from 'tamagui';
import Typography from 'ui/typography';
import { screenWidth } from 'utils/screenDimensions';
import { AnimatedXStack } from 'components/AnimatedUIElements';
import {
  LeftArrowLgIconSvg,
  RightArrowLgIconSvg,
  ShowRefreshIcon,
} from 'assets/icons';
import useUpdateEffect from 'hooks/useUpdateEffect';
import { I18nManager } from 'react-native';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

type IPropsType = {
  showRefresh?: boolean;
  onPressRefresh?: VoidFunction;
  showArrow?: boolean;
  disabled?: boolean;
  isLoading?: boolean;
  ContainerProps?: XStackProps;
  startFrom?: 'left' | 'right';
  color?: 'green' | 'orange';
  title?: string;
  horizontalSpaces?: number;
  onCompleteSwipe: (resetFn: () => void) => void;
};

const SwipeToContinueBtn: FC<IPropsType> = ({
  showRefresh = false,
  onPressRefresh = () => {},
  showArrow = true,
  disabled = false,
  isLoading = false,
  ContainerProps = {},
  startFrom = 'left',
  color = 'green',
  title = '',
  onCompleteSwipe = () => {},
  horizontalSpaces = 116,
}) => {
  const CONTAINER_WIDTH = screenWidth - horizontalSpaces;
  const isRtl = I18nManager.isRTL;

  const START_POSITION =
    startFrom === 'left' && isRtl
      ? -CONTAINER_WIDTH
      : startFrom === 'left' && !isRtl
      ? 0
      : startFrom === 'right' && isRtl
      ? 0
      : CONTAINER_WIDTH;

  const END_POSITION =
    startFrom === 'left' && isRtl
      ? 0
      : startFrom === 'left' && !isRtl
      ? CONTAINER_WIDTH
      : startFrom === 'right' && isRtl
      ? -CONTAINER_WIDTH
      : 0;

  const position = useSharedValue(START_POSITION);

  const reset = () => {
    runOnUI(() => {
      'worklet';
      position.value = withTiming(START_POSITION, { duration: 100 });
    })();
  };

  useUpdateEffect(() => {
    runOnUI(() => {
      'worklet';
      position.value = withTiming(START_POSITION, { duration: 100 });
    })();
  }, [startFrom, isRtl]);

  const panGesture = Gesture.Pan()
    .onUpdate(e => {
      if (disabled || isLoading) return;
      let newPosition = START_POSITION + e.translationX;
      const min = Math.min(START_POSITION, END_POSITION);
      const max = Math.max(START_POSITION, END_POSITION);
      position.value = Math.max(min, Math.min(newPosition, max));
    })
    .onEnd(() => {
      const midPoint = (START_POSITION + END_POSITION) / 2;
      const isCompleted =
        startFrom === 'left'
          ? position.value > midPoint
          : position.value < midPoint;

      if (isCompleted) {
        position.value = withTiming(END_POSITION, { duration: 100 });
        setTimeout(() => {
          onCompleteSwipe(reset);
        }, 150);
      } else {
        position.value = withTiming(START_POSITION, { duration: 100 });
      }
    })
    .runOnJS(true);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: position.value }],
  }));

  return (
    <XStack
      w='100%'
      h='$52'
      bg={color === 'green' ? '#00A2A0' : '#FF9457'}
      ai='center'
      jc='center'
      p='$6'
      br='$10'
      opacity={disabled && !showRefresh ? 0.5 : 'unset'}
      {...ContainerProps}
    >
      <GestureHandlerRootView
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          borderRadius: 100,
          padding: 6,
        }}
      >
        <GestureDetector gesture={panGesture}>
          <AnimatedXStack
            opacity={disabled && !showRefresh ? 0.5 : 'unset'}
            w='$40'
            h='$40'
            bg='white'
            br='$10'
            ai='center'
            jc='center'
            onPress={() => {
              if (showRefresh && !!onPressRefresh) {
                onPressRefresh();
              }
            }}
            disabled={isLoading || (disabled && !showRefresh)}
            style={animatedStyle}
          >
            {isLoading ? (
              <DefaultSpinner
                color={color === 'green' ? '#00A2A0' : '#FF9457'}
              />
            ) : showRefresh ? (
              <ShowRefreshIcon
                color={color === 'green' ? '#00A2A0' : '#FF9457'}
              />
            ) : startFrom === 'left' && showArrow ? (
              <RightArrowLgIconSvg
                color={color === 'green' ? '#00A2A0' : '#FF9457'}
              />
            ) : startFrom === 'right' && showArrow ? (
              <LeftArrowLgIconSvg
                color={color === 'green' ? '#00A2A0' : '#FF9457'}
              />
            ) : (
              <></>
            )}
          </AnimatedXStack>
        </GestureDetector>
      </GestureHandlerRootView>
      <Typography size='$16' semiBold col='white'>
        {title}
      </Typography>
    </XStack>
  );
};

export default SwipeToContinueBtn;
