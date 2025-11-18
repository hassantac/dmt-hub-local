import { AnimatedXStack } from 'components/AnimatedUIElements';
import { FC, memo } from 'react';
import { SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { XStack } from 'tamagui';
import { screenWidth } from 'utils/screenDimensions';

interface IPropsType {
  progress: SharedValue<number>;
  activeStory: SharedValue<number>;
  length: number;
}

interface IProgressItemProps extends Omit<IPropsType, 'length'> {
  index: number;
  width: number;
}

const ProgressItem: FC<IProgressItemProps> = ({
  progress,
  index,
  width,
  activeStory,
}) => {
  const animatedStyle = useAnimatedStyle(() => {
    if (activeStory.value < index) {
      return { width: 0 };
    }

    if (activeStory.value > index) {
      return { width };
    }

    return { width: width * progress.value };
  });

  return (
    <XStack
      w={width}
      bg='rgba(255,255,255,0.4)'
      h='$3'
      br='$3'
      overflow='hidden'
      zIndex='$4'
    >
      <AnimatedXStack
        h='$6'
        br='$3'
        overflow='hidden'
        bg='#fff'
        style={animatedStyle}
      />
    </XStack>
  );
};

const Progress: FC<IPropsType> = ({ progress, activeStory, length }) => {
  const width = (screenWidth - 32 - (length - 1) * 4) / length;

  return (
    <XStack
      pos='absolute'
      top='$16'
      left='$16'
      height='$3'
      gap='$4'
      zIndex='$4'
      w={screenWidth}
    >
      {[...Array(length).keys()].map(val => (
        <ProgressItem
          activeStory={activeStory}
          progress={progress}
          index={val}
          width={width}
          key={val}
        />
      ))}
    </XStack>
  );
};

export default memo(Progress);
