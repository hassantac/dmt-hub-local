import { useCallback, useRef } from "react";
import {
  useSharedValue,
  withTiming,
  cancelAnimation,
  Easing,
  WithTimingConfig,
} from "react-native-reanimated";
import useUpdateEffect from './useUpdateEffect';

interface UsePauseableStoryAnimationProps {
  duration: number;
  toValue?: number;
  fromValue?: number;
  config?: Omit<WithTimingConfig, 'duration'>;
}

const usePauseableStoryAnimation = ({
  duration,
  toValue = 1,
  fromValue = 0,
  config = {},
}: UsePauseableStoryAnimationProps) => {
  const animation = useSharedValue(fromValue);
  const progressRef = useRef(0);
  const startTimeRef = useRef(0);
  const isPausedRef = useRef(false);
  const remainingDurationRef = useRef(duration);

  useUpdateEffect(() => {
    remainingDurationRef.current = duration;
  }, [duration]);

  const start = useCallback(
    (newDuration?: number) => {
      'worklet';
      if (isPausedRef.current) {
        // Resume from where we left off
        startTimeRef.current = Date.now();
        animation.value = withTiming(toValue, {
          duration: newDuration ?? remainingDurationRef.current,
          easing: config.easing ?? Easing.linear,
        });
        isPausedRef.current = false;
      } else {
        // Start fresh
        startTimeRef.current = Date.now();
        remainingDurationRef.current = duration;
        animation.value = withTiming(toValue, {
          duration: newDuration ?? duration,
          easing: config.easing ?? Easing.linear,
        });
      }
    },
    [animation, duration, toValue, config.easing]
  );

  const pause = useCallback(() => {
    'worklet';
    if (!isPausedRef.current) {
      cancelAnimation(animation);

      // Calculate progress and remaining duration
      const elapsedTime = Date.now() - startTimeRef.current;
      progressRef.current = animation.value;
      remainingDurationRef.current = Math.max(
        0,
        duration * (1 - elapsedTime / duration)
      );

      isPausedRef.current = true;
    }
  }, [animation, duration]);

  const reset = useCallback(() => {
    'worklet';
    cancelAnimation(animation);
    animation.value = fromValue;
    progressRef.current = 0;
    remainingDurationRef.current = duration;
    isPausedRef.current = false;
  }, [animation, fromValue, duration]);

  return {
    animation,
    startAnimation: start,
    pauseAnimation: pause,
    resetAnimation: reset,
    isPaused: isPausedRef.current,
    currentProgress: progressRef.current,
  };
};

export default usePauseableStoryAnimation;
