import { times } from 'lodash';
import { FC, useState } from 'react';
import { XStack, XStackProps, YStack } from 'tamagui';

interface IPropsType {
  ContainerProps?: XStackProps;
  LineProps?: XStackProps;
  color?: string;
  dashGap?: number;
  size?: number;
  dashWidth?: number;
  horizontal?: boolean;
}

const DashedLine: FC<IPropsType> = ({
  color = '#A5A5A5',
  dashGap = 2,
  size = 1,
  dashWidth = 6,
  horizontal = true,
  ContainerProps = {},
  LineProps = {},
}) => {
  const [lineLength, setLineLength] = useState(0);

  const numOfDashes = Math.ceil(lineLength / (dashGap + dashWidth));

  if (horizontal) {
    return (
      <XStack
        w='100%'
        ai='center'
        gap={dashGap}
        {...ContainerProps}
        onLayout={event => {
          const { width } = event.nativeEvent.layout;
          setLineLength(width);
        }}
      >
        {times(numOfDashes).map(val => {
          return (
            <XStack
              {...LineProps}
              key={val}
              w={dashWidth}
              h={size}
              bg={color}
            />
          );
        })}
      </XStack>
    );
  }

  return (
    <YStack
      h='100%'
      ai='center'
      gap={dashGap}
      {...ContainerProps}
      onLayout={event => {
        const { height } = event.nativeEvent.layout;
        setLineLength(height);
      }}
    >
      {times(numOfDashes).map(val => {
        return (
          <XStack {...LineProps} key={val} w={size} h={dashWidth} bg={color} />
        );
      })}
    </YStack>
  );
};

export default DashedLine;
