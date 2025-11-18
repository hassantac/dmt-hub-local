import useDeepCompareEffect from 'hooks/useDeepCompareEffect';
import usePauseableStoryAnimation from 'hooks/usePauseableStoryAnimation';
import { forwardRef, useImperativeHandle, useState } from 'react';
import { GestureResponderEvent, Modal, Pressable } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import Animated, {
  runOnJS,
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';
import { ITransformedStoryGroup } from 'types & schemas/hive/hive.types';
import i18n from 'utils/i18n';
import { screenWidth } from 'utils/screenDimensions';
import StoryItem from './StoryItem';

export type StoryModalPublicMethods = {
  show: (id: string) => void;
  hide: () => void;
};

interface IPropsType {
  stories: ITransformedStoryGroup[];
}

type ShareableStory = {
  id: string;
  stories: Array<{
    docId: number;
    storyId: number;
  }>;
};

const serializeStories = (
  stories: ITransformedStoryGroup[]
): ShareableStory[] => {
  return stories.map(group => ({
    id: group.id,
    stories: group.stories.map(story => ({
      docId: story.docId,
      storyId: story.storyId,
    })),
  }));
};

const StoryPreviewModal = forwardRef<StoryModalPublicMethods, IPropsType>(
  ({ stories }, ref) => {
    const { top } = useSafeAreaInsets();
    const [visible, setVisible] = useState(false);

    const storiesShared = useSharedValue(serializeStories(stories));
    const widthShared = useSharedValue(screenWidth);
    const x = useSharedValue(0);
    const isTapping = useSharedValue(false);
    const currentStory = useSharedValue(stories[0]?.stories[0]?.docId);
    const contextX = useSharedValue(0);

    useDeepCompareEffect(() => {
      storiesShared.value = serializeStories(stories);
    }, [stories]);

    const userIndex = useDerivedValue(() =>
      Math.round(x.value / widthShared.value)
    );
    const storyIndex = useDerivedValue(() => {
      return storiesShared.value[userIndex.value]?.stories.findIndex(
        story => story.docId === currentStory.value
      );
    });
    const userId = useDerivedValue(
      () => storiesShared.value[userIndex.value]?.id
    );
    const previousUserId = useDerivedValue(
      () => storiesShared.value[userIndex.value - 1]?.id
    );
    const nextUserId = useDerivedValue(
      () => storiesShared.value[userIndex.value + 1]?.id
    );
    const previousStory = useDerivedValue(() => {
      return storyIndex.value !== undefined
        ? storiesShared.value[userIndex.value]?.stories[storyIndex.value - 1]
            ?.docId
        : undefined;
    });
    const nextStory = useDerivedValue(() => {
      return storyIndex.value !== undefined
        ? storiesShared.value[userIndex.value]?.stories[storyIndex.value + 1]
            ?.docId
        : undefined;
    });

    const { animation, startAnimation, resetAnimation, pauseAnimation } =
      usePauseableStoryAnimation({
        duration: 30000,
        fromValue: 0,
        toValue: 1,
      });

    const scrollTo = (id: string, animated = true) => {
      'worklet';

      const newUserIndex = storiesShared.value?.findIndex(
        story => story.id === id
      );
      const newX = newUserIndex * widthShared.value;
      x.value = animated ? withTiming(newX, { duration: 500 }) : newX;
      const userStories = storiesShared.value[newUserIndex]?.stories;
      const newStory = userStories?.[0]?.docId;
      currentStory.value = newStory;
    };

    const onClose = () => {
      setVisible(false);
      x.value = 0;
      contextX.value = 0;
      currentStory.value = stories[0]?.stories[0]?.docId;
      resetAnimation();
    };

    const toNextStory = (value = true) => {
      'worklet';

      if (!value) {
        return;
      }

      if (!nextStory.value) {
        if (nextUserId.value) {
          scrollTo(nextUserId.value);
        } else {
          runOnJS(onClose)();
        }
      } else {
        resetAnimation();
        currentStory.value = nextStory.value;
      }
    };

    const toPreviousStory = () => {
      'worklet';

      if (!previousStory.value) {
        if (previousUserId.value) {
          scrollTo(previousUserId.value);
        } else {
          runOnJS(onClose)();
        }
      } else {
        resetAnimation();
        currentStory.value = previousStory.value;
      }
    };

    const pan = Gesture.Pan()
      .onBegin(() => {
        'worklet';

        resetAnimation();
        isTapping.value = true;
        contextX.value = x.value;
      })
      .onUpdate(ev => {
        'worklet';

        x.value = Math.max(
          0,
          Math.min(
            contextX.value + -ev.translationX,
            widthShared.value * (storiesShared.value?.length - 1)
          )
        );
      })
      .onEnd(() => {
        'worklet';

        const diff = x.value - contextX.value;
        let newX: number;
        if (Math.abs(diff) < widthShared.value / 4) {
          newX = contextX.value;
        } else {
          newX =
            diff > 0
              ? Math.ceil(x.value / widthShared.value) * widthShared.value
              : Math.floor(x.value / widthShared.value) * widthShared.value;
        }
        x.value = withTiming(newX, { duration: 300 });
        const newUserId =
          storiesShared.value[Math.round(newX / widthShared.value)]?.id;
        if (newUserId !== undefined) {
          scrollTo(newUserId, true);
        }
      });

    const show = (id: string) => {
      scrollTo(id, false);
      setTimeout(() => {
        setVisible(true);
      }, 100);
    };

    useImperativeHandle(
      ref,
      () => ({
        show,
        hide: onClose,
      }),
      []
    );

    useAnimatedReaction(
      () => animation.value,
      (res, prev) => {
        res !== prev && toNextStory(res === 1);
      },
      [animation.value]
    );

    const onPress = ({ nativeEvent: { locationX } }: GestureResponderEvent) => {
      if (locationX < screenWidth / 2) {
        if (i18n.language === 'ar') {
          toNextStory();
        } else {
          toPreviousStory();
        }
      } else {
        if (i18n.language === 'ar') {
          toPreviousStory();
        } else {
          toNextStory();
        }
      }
    };

    return (
      <>
        <Modal animationType='none' transparent visible={visible}>
          <KeyboardAwareScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps='handled'
          >
            <YStack f={1} bg='black' pt={top}>
              <GestureDetector gesture={pan}>
                <Animated.View
                  style={{
                    flex: 1,
                  }}
                >
                  <Pressable
                    onPressIn={() => {
                      isTapping.value = true;
                      resetAnimation();
                    }}
                    onPress={onPress}
                    onPressOut={() => {
                      isTapping.value = false;
                    }}
                    style={{ flex: 1 }}
                  >
                    {stories.map((val, idx) => (
                      <StoryItem
                        onClose={onClose}
                        x={x}
                        index={idx}
                        key={val.id}
                        activeUser={userId}
                        progress={animation}
                        startAnimation={startAnimation}
                        resetAnimation={resetAnimation}
                        pauseAnimation={pauseAnimation}
                        activeStory={currentStory}
                        id={val.id}
                        stories={val.stories}
                        titleAr={val.titleAr}
                        titleEn={val.titleEn}
                      />
                    ))}
                  </Pressable>
                </Animated.View>
              </GestureDetector>
            </YStack>
          </KeyboardAwareScrollView>
        </Modal>
      </>
    );
  }
);

export default StoryPreviewModal;
