import {
  DeleteTodoIconSvg,
  EditTodoIconSvg,
  TaskSelectIconSvg,
} from 'assets/icons';
import { FC, useRef } from 'react';
import { Pressable, Animated, I18nManager } from 'react-native';
import { XStack, XStackProps, YStack } from 'tamagui';
import { IUserTodo } from 'types & schemas/todo/todo.types';
import Typography from 'ui/typography';
import {
  GestureHandlerRootView,
  Swipeable,
} from 'react-native-gesture-handler';
import IconButton from 'ui/general/IconButton';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import dMoment from 'utils/dMoment.utils';
interface IPropsType {
  ContainerProps?: XStackProps;
  task: IUserTodo;
  onPressEdit?: VoidFunction;
  onPressDelete?: VoidFunction;
  isLoading?: boolean;
  onChangeStatus?: VoidFunction;
}

const SWIPE_THRESHOLD = 112; // Total width of both buttons

const SingleTodoItem: FC<IPropsType> = ({
  ContainerProps = {},
  task,
  onPressDelete = () => {},
  onPressEdit = () => {},
  isLoading,
  onChangeStatus = () => {},
}) => {
  const swipeableRef = useRef<Swipeable>(null);
  const isRTL = I18nManager.isRTL;
  const isActive = task.status === 2;

  const renderActions = (_, dragX) => {
    const trans = dragX.interpolate({
      inputRange: isRTL ? [0, SWIPE_THRESHOLD] : [-SWIPE_THRESHOLD, 0],
      outputRange: isRTL ? [-SWIPE_THRESHOLD, 0] : [0, SWIPE_THRESHOLD],
      extrapolate: 'clamp',
    });

    return (
      <XStack ai='center' jc={isRTL ? 'flex-start' : 'flex-end'}>
        <Animated.View
          style={{
            transform: [{ translateX: trans }],
          }}
        >
          <XStack
            ai='center'
            jc='center'
            gap='$12'
            paddingStart='$14'
            paddingEnd='$6'
          >
            <IconButton
              rounded
              icon={EditTodoIconSvg}
              bg='#E9FFFF'
              onPress={() => {
                if (swipeableRef?.current) {
                  swipeableRef.current.close();
                }
                onPressEdit();
              }}
              disabled={isLoading}
            />
            <IconButton
              rounded
              icon={() => <DeleteTodoIconSvg />}
              bg='#FFE7E7'
              isLoading={isLoading}
              onPress={() => {
                onPressDelete();
              }}
            />
          </XStack>
        </Animated.View>
      </XStack>
    );
  };

  return (
    <GestureHandlerRootView>
      <Swipeable
        ref={swipeableRef}
        renderLeftActions={isRTL ? renderActions : undefined}
        renderRightActions={!isRTL ? renderActions : undefined}
        rightThreshold={SWIPE_THRESHOLD / 2}
        leftThreshold={-SWIPE_THRESHOLD / 2}
        overshootRight={false}
        overshootLeft={false}
        containerStyle={{ marginBottom: 12 }}
      >
        <XStack
          bw='$1'
          boc={isActive ? '#C6F8F8' : '#EDEDED'}
          br='$3'
          py='$8'
          px='$16'
          ai='center'
          jc='space-between'
          gap='$40'
          bg={isActive ? '#F6FFFF' : 'transparent'}
          {...ContainerProps}
        >
          <YStack f={1}>
            <Typography
              size='$14'
              col={isActive ? '#00A2A0' : '#000'}
              medium
              mb='$8'
            >
              {task.description}
            </Typography>
            <Typography
              size='$12'
              medium
              col={isActive ? '#00A2A0' : '#878787'}
            >
              {dMoment(task.createdOn).format('HH:mm - DD MMMM YYYY')}
            </Typography>
          </YStack>
          {isLoading ? (
            <XStack ai='center' gap='$12'>
              <DefaultSpinner />
            </XStack>
          ) : (
            <XStack ai='center' gap='$12'>
              <Pressable
                disabled={isLoading}
                onPress={ev => {
                  ev.stopPropagation();
                  onChangeStatus();
                }}
              >
                <TaskSelectIconSvg isActive={isActive} />
              </Pressable>
            </XStack>
          )}
        </XStack>
      </Swipeable>
    </GestureHandlerRootView>
  );
};

export default SingleTodoItem;
