import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { XStack, YStack, YStackProps } from 'tamagui';
import AskItWidget from './AskItWidget';
import { IApplicableHomeWidgetType } from 'types & schemas/common.types';
import { includes } from 'lodash';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import AskHrWidget from './AskHrWidget';
import { screenWidth } from 'utils/screenDimensions';
import useInterval from 'hooks/useInterval';

type IPropsType = {
  ContainerProps?: YStackProps;
  availableWidgets?: IApplicableHomeWidgetType['widgetCode'][];
};

const AskWidgets: FC<IPropsType> = ({
  ContainerProps = {},
  availableWidgets = [],
}) => {
  const ref = useRef<FlatList>(null);
  const isManualScroll = useRef<boolean>(false);
  const isAnimating = useRef<boolean>(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const widgetList = useMemo(
    () => [
      ...(includes(availableWidgets, 'ASK_IT')
        ? [
            {
              type: 'ASK_IT',
            },
          ]
        : []),
      ...(includes(availableWidgets, 'ASK_HR')
        ? [
            {
              type: 'ASK_HR',
            },
          ]
        : []),
    ],
    []
  );

  const scrollToIndex = (index: number, animated = true) => {
    if (!ref.current || isAnimating?.current) return;

    isAnimating.current = true;
    setTimeout(() => {
      ref.current?.scrollToIndex({
        index: index,
        animated: true,
      });
    }, 100);
    setSelectedIndex(index);

    setTimeout(
      () => {
        isAnimating.current = false;
      },
      animated ? 300 : 0
    );
  };

  useInterval(() => {
    if (
      !isManualScroll.current &&
      widgetList.length > 1 &&
      !isAnimating.current
    ) {
      const nextIndex = selectedIndex === 1 ? 0 : 1;
      scrollToIndex(nextIndex);
    }
  }, 3000);

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (isAnimating.current) return;

      const position = event.nativeEvent.contentOffset.x;
      const index = Math.round(position / screenWidth);
      setSelectedIndex(index);
      isManualScroll.current = false;
    },
    [widgetList.length, scrollToIndex]
  );

  if (
    !includes(availableWidgets, 'ASK_IT') &&
    !includes(availableWidgets, 'ASK_HR')
  ) {
    return <></>;
  }

  return (
    <YStack {...ContainerProps}>
      <FlatList
        ref={ref}
        nestedScrollEnabled
        data={widgetList}
        keyExtractor={_ => `${_.type}`}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => {
          if (item?.type === 'ASK_IT') {
            return (
              <XStack width={screenWidth} px='$16'>
                <AskItWidget ContainerProps={{ f: 1 }} />
              </XStack>
            );
          }

          return (
            <XStack width={screenWidth} px='$16'>
              <AskHrWidget ContainerProps={{ f: 1 }} />
            </XStack>
          );
        }}
        bounces={false}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        onScrollBeginDrag={() => (isManualScroll.current = true)}
      />
      {widgetList?.length > 1 && (
        <XStack w='100%' jc='center' ai='center' h='$12' mt='$12'>
          <XStack ai='center' px='$12' py='$4' gap='$8'>
            {widgetList?.map((_, index) => {
              return (
                <YStack
                  {...(selectedIndex === index
                    ? { h: '$8', w: '$8', bg: '$primary' }
                    : { h: '$8', w: '$8', bg: '#EAEAEA' })}
                  br='$12'
                  key={index}
                />
              );
            })}
          </XStack>
        </XStack>
      )}
    </YStack>
  );
};

export default AskWidgets;
