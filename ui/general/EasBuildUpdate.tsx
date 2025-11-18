import * as Updates from 'expo-updates';
import { XStack, YStack } from 'tamagui';
import Typography from 'ui/typography';
import { screenHeight, screenWidth } from 'utils/screenDimensions';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
  useAnimatedReaction,
  runOnJS,
} from 'react-native-reanimated';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DMTLogoSvg } from 'assets/icons';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const CIRCLE_SIZE = 120;
const STROKE_WIDTH = 10;
const RADIUS = (CIRCLE_SIZE - STROKE_WIDTH) / 2;
const CENTER = CIRCLE_SIZE / 2;

const EasBuildUpdate = () => {
  const { top, bottom } = useSafeAreaInsets();
  const appState = useRef(AppState.currentState);
  const { isUpdateAvailable, isUpdatePending } = Updates.useUpdates();
  const progress = useSharedValue(0);
  const [percentage, setPercentage] = useState(0);
  const [updateFetched, setUpdateFetched] = useState(false);
  const isCheckingUpdate = useRef(false);
  const reloadTimerRef = useRef<NodeJS.Timeout | null>(null);
  const hasReloadedRef = useRef(false);
  const isUpdatePendingRef = useRef(isUpdatePending);
  const updateFetchedRef = useRef(updateFetched);

  // Keep refs in sync with current values
  useEffect(() => {
    isUpdatePendingRef.current = isUpdatePending;
  }, [isUpdatePending]);

  useEffect(() => {
    updateFetchedRef.current = updateFetched;
  }, [updateFetched]);

  // Helper function to trigger reload
  const triggerReload = useRef(() => {
    // Clear any existing timer
    if (reloadTimerRef.current) {
      clearTimeout(reloadTimerRef.current);
      reloadTimerRef.current = null;
    }

    // Only reload if update is pending, app is active, and we haven't already reloaded
    const currentState = AppState.currentState;
    if (
      isUpdatePendingRef.current &&
      currentState === 'active' &&
      !hasReloadedRef.current
    ) {
      // Add a small delay to ensure update is fully processed
      reloadTimerRef.current = setTimeout(async () => {
        try {
          // Double-check app is still active and update is still pending before reloading
          const finalState = AppState.currentState;
          const finalPending = isUpdatePendingRef.current;
          if (
            finalState === 'active' &&
            finalPending &&
            !hasReloadedRef.current
          ) {
            hasReloadedRef.current = true;
            await Updates.reloadAsync();
          }
        } catch (error) {
          console.error('Error reloading app:', error);
          // Reset flag on error so we can retry
          hasReloadedRef.current = false;
        } finally {
          if (reloadTimerRef.current) {
            reloadTimerRef.current = null;
          }
        }
      }, 500); // 500ms delay to ensure everything is ready
    }
  }).current;

  // Check for updates on initial mount and when app becomes active
  const checkForUpdates = useRef(async () => {
    // Prevent redundant checks
    if (isCheckingUpdate.current || updateFetchedRef.current) {
      return;
    }

    isCheckingUpdate.current = true;
    try {
      const update = await Updates.checkForUpdateAsync();
      if (update.isAvailable) {
        await Updates.fetchUpdateAsync();
        setUpdateFetched(true);
        // Reset reload flag when new update is fetched
        hasReloadedRef.current = false;
      }
    } catch (error) {
      console.error('Error checking/fetching update:', error);
    } finally {
      isCheckingUpdate.current = false;
    }
  }).current;

  // Check for updates on initial mount if app is active
  useEffect(() => {
    if (AppState.currentState === 'active') {
      checkForUpdates();
    }
  }, []);

  // Handle app state changes: check for updates and trigger reload when needed
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      // Only check for updates when app becomes active
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        checkForUpdates();
      }

      // Trigger reload check when app becomes active and update is pending
      if (nextAppState === 'active') {
        triggerReload();
      }

      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Watch for isUpdatePending changes and trigger reload if app is active
  useEffect(() => {
    if (isUpdatePending && AppState.currentState === 'active') {
      triggerReload();
    }

    return () => {
      // Clean up timer on unmount or when dependencies change
      if (reloadTimerRef.current) {
        clearTimeout(reloadTimerRef.current);
        reloadTimerRef.current = null;
      }
    };
  }, [isUpdatePending]);

  useEffect(() => {
    // if (isUpdatePending) {
    progress.value = 0;
    setPercentage(0);
    progress.value = withTiming(1, {
      duration: 20000,
      easing: Easing.linear,
    });
    // }
  }, [isUpdatePending]);

  useAnimatedReaction(
    () => progress.value,
    value => {
      runOnJS(setPercentage)(Math.round(value * 100));
    }
  );

  const getArcPath = (progressValue: number) => {
    'worklet';
    if (progressValue === 0) {
      return '';
    }

    // When progress reaches 100%, draw a complete circle
    if (progressValue >= 1) {
      // Draw a complete circle using two 180-degree arcs
      const startX = CENTER;
      const startY = CENTER - RADIUS;
      const midX = CENTER;
      const midY = CENTER + RADIUS;
      return `M ${startX} ${startY} A ${RADIUS} ${RADIUS} 0 1 1 ${midX} ${midY} A ${RADIUS} ${RADIUS} 0 1 1 ${startX} ${startY}`;
    }

    const angle = progressValue * 2 * Math.PI - Math.PI / 2;
    const x = CENTER + RADIUS * Math.cos(angle);
    const y = CENTER + RADIUS * Math.sin(angle);
    const largeArcFlag = progressValue > 0.5 ? 1 : 0;

    return `M ${CENTER} ${
      CENTER - RADIUS
    } A ${RADIUS} ${RADIUS} 0 ${largeArcFlag} 1 ${x} ${y}`;
  };

  const animatedPathProps = useAnimatedProps(() => {
    return {
      d: getArcPath(progress.value),
    };
  });

  if (!isUpdateAvailable || !isUpdatePending) {
    return <></>;
  }

  return (
    <YStack
      w={screenWidth}
      h={screenHeight}
      jc='flex-end'
      zi='$5'
      pos='absolute'
      t='$0'
      b='$0'
      l='$0'
      r='$0'
      bg='#fff'
    >
      <YStack
        f={1}
        ai='center'
        jc='space-between'
        zi='$5'
        gap='$16'
        pt={top + 16}
        pb={bottom + 16}
      >
        <YStack f={1} ai='center' jc='center' gap='$8' w='100%'>
          <YStack ai='center' jc='center' w='100%'>
            <XStack pos='relative' ai='center' jc='center'>
              <Svg width={CIRCLE_SIZE} height={CIRCLE_SIZE}>
                <Circle
                  cx={CENTER}
                  cy={CENTER}
                  r={RADIUS}
                  stroke='#EEEEEE'
                  strokeWidth={STROKE_WIDTH}
                  fill='none'
                />
                <AnimatedPath
                  animatedProps={animatedPathProps}
                  stroke='#00A2A0'
                  strokeWidth={STROKE_WIDTH}
                  fill='none'
                  strokeLinecap='round'
                />
              </Svg>
              <YStack
                pos='absolute'
                ai='center'
                jc='center'
                style={{
                  width: CIRCLE_SIZE,
                  height: CIRCLE_SIZE,
                }}
              >
                <Typography size='$20' medium col='#00A2A0'>
                  {percentage}%
                </Typography>
              </YStack>
            </XStack>
            <Typography mt='$18' size='$14' col='#000000' ta='center'>
              App is being updated.
            </Typography>
            <Typography size='$14' col='#000000' ta='center'>
              Please wait...
            </Typography>
          </YStack>
        </YStack>
        <DMTLogoSvg />
      </YStack>
    </YStack>
  );
};

export default EasBuildUpdate;
