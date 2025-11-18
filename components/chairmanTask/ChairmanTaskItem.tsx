import {
  AttachedIconSvg,
  CompleteArrowIcon,
  DelayIcon,
  InProgressArrowIcon,
  PriorityFlagIconSvg,
  ScheduleIconSvg,
  TaskAttachmentIconSVG,
  TaskLockIconSvg,
} from 'assets/icons';
import { router } from 'expo-router';
import { FC } from 'react';
import { XStack, YStack } from 'tamagui';
import { IChairmanTaskItem } from 'types & schemas/chairmanTasks/chairmanTasks.types';
import Typography from 'ui/typography';
import dMoment from 'utils/dMoment.utils';

interface IPropsType {
  item: IChairmanTaskItem;
}

const ChairmanTaskItem: FC<IPropsType> = ({ item }) => {
  console.log('item=>', item);
  return (
    <XStack
      jc={'space-between'}
      px='$16'
      py='$12'
      bg={item?.toAction ? '#F3FFF3' : 'white'}
      mb='$8'
      br={'$2'}
      bw={1}
      gap='$10'
      borderColor={'#F4F4F4'}
      onPress={() =>
        router.navigate(
          `/private/chairmanTasks/requestDetail/${item.requestId}`
        )
      }
    >
      <YStack flex={1}>
        <Typography size={'$14'} medium color='black' numberOfLines={2}>
          {item?.title}
        </Typography>
        <Typography size={'$12'} color='#4E4E4E'>
          {item?.createdBy?.userNameEn}
          {item?.dueDate
            ? ` - ${dMoment(item?.dueDate).format('DD/MM/YYYY')}`
            : ''}
        </Typography>
      </YStack>
      <YStack gap='$5' ai='flex-end'>
        <Typography size={'$12'} color='#4E4E4E'>
          {item?.createdOn ? dMoment(item?.createdOn).format('DD/MM/YYYY') : ''}
        </Typography>
        <XStack ai='center' gap='$4'>
          {item.hasAttachment ? <TaskAttachmentIconSVG /> : null}
          {item?.confidential ? <TaskLockIconSvg /> : null}
          {item?.scheduled ? <ScheduleIconSvg /> : null}
          {item.status?.id === 2 ? (
            <CompleteArrowIcon />
          ) : item?.status?.id === 3 ? (
            <DelayIcon />
          ) : item?.status?.id === 1 ? (
            <InProgressArrowIcon />
          ) : (
            <></>
          )}
          <PriorityFlagIconSvg
            filled
            color={
              item?.priority?.id === 1
                ? '#D21E02'
                : item?.priority?.id === 2
                ? '#FA9D39'
                : '#028013'
            }
          />
        </XStack>
      </YStack>
    </XStack>
  );
};

export default ChairmanTaskItem;
