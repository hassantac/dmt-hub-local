import {
  SingleTaskAttachmentIconSVG,
  SingleTaskDateIconSVG,
} from 'assets/icons';
import useTaskStatuses from 'hooks/useTaskStatuses';
import { find } from 'lodash';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Progress, XStack, XStackProps, YStack } from 'tamagui';
import { ITaskType } from 'types & schemas/task/task.types';
import AvatarImage from 'ui/general/AvatarImage';
import Typography from 'ui/typography';
import { I18nManager } from 'react-native';
import dMoment from 'utils/dMoment.utils';

interface IProps {
  containerProps?: XStackProps;
  task?: ITaskType;
  onPress?: VoidFunction;
}

const SingleTask: FC<IProps> = ({
  containerProps,
  task,
  onPress = () => {},
}) => {
  const { statusList } = useTaskStatuses();
  const [t] = useTranslation();

  return (
    <YStack
      br='$4'
      marginEnd='$16'
      marginStart='$16'
      mb='$16'
      px='$12'
      py='$15'
      bw='$1'
      boc='#EDEDED'
      {...containerProps}
      onPress={onPress}
    >
      <XStack jc='space-between' ai={'flex-start'}>
        <XStack br='$2' bg='#FFECE2'>
          <Typography
            col='#D87035'
            px='$10'
            py='$6'
            size='$10'
            medium
            tt='uppercase'
          >
            {find(statusList, { value: task?.status?.toString() })?.label}
          </Typography>
        </XStack>
        <XStack bg='#E5EDFF' br='$2' p='$4'>
          <Typography size='$14' medium col='#486091'>
            {task?.attachmentCount || 0}
          </Typography>
          <SingleTaskAttachmentIconSVG />
        </XStack>
      </XStack>
      <YStack f={1} ai={'flex-start'}>
        <Typography size='$16' medium mt='$16'>
          {task?.taskName}
        </Typography>
      </YStack>
      {task?.underSecretaryTask ? (
        <YStack ai={'flex-start'} mt='$10'>
          <XStack px='$12' py='$6' bg='#FCD3FF' br='$8' ai='center'>
            <Typography size='$10' medium col='#533B55'>
              {t('task.underSecretaryDirection')}
            </Typography>
          </XStack>
        </YStack>
      ) : null}
      {task?.ppctask ? (
        <YStack ai={'flex-start'} mt='$10'>
          <XStack px='$12' py='$6' bg='#a9eaf1' br='$8' ai='center'>
            <Typography size='$10' medium col='#533B55'>
              {t('task.taskManagementPPC')}
            </Typography>
          </XStack>
        </YStack>
      ) : null}
      <XStack ai='center' mt='$12'>
        <SingleTaskDateIconSVG />
        <Typography size='$12' medium marginStart='$8'>
          {`${t('home.due')}: ${dMoment(task?.taskDueDate).format(
            'DD MMM YYYY'
          )}`}
        </Typography>
      </XStack>
      <XStack mt='$16' jc='space-between' ai='center'>
        <XStack ai='center'>
          <AvatarImage
            size='$24'
            docId={task?.createdBy?.profileImage?.externalDocumentId}
          />
          <Typography size='$12' marginStart='$6'>
            {task?.createdBy?.userNameEn}
          </Typography>
        </XStack>
      </XStack>
      <YStack mt='$16'>
        <XStack jc='space-between' mb='$8'>
          <Typography size='$12' col='#909090' medium>
            {t('home.progress')}
          </Typography>
          <Typography
            size='$12'
            semiBold
            col={
              getColorBasedOnPercentage(task?.completedPercentage || 0).primary
            }
          >{`${task?.completedPercentage || 0}%`}</Typography>
        </XStack>
        <Progress
          h='$6'
          size={1}
          bg={
            getColorBasedOnPercentage(task?.completedPercentage || 0).secondary
          }
          value={task?.completedPercentage || 0}
          scaleX={I18nManager.isRTL ? -1 : 1}
        >
          <Progress.Indicator
            bg={
              getColorBasedOnPercentage(task?.completedPercentage || 0).primary
            }
          />
        </Progress>
      </YStack>
    </YStack>
  );
};

export default SingleTask;

// const calPercentage = (percentage: number, amount: number) => {
//   return (percentage / 100) * amount;
// };

const getColorBasedOnPercentage = (percentage: number) => {
  if (percentage <= 40)
    return {
      primary: '#E52323',
      secondary: '#FFDBC7',
    };
  if (percentage >= 60) return { primary: '#278507', secondary: '#CBFFD0' };
  return {
    primary: '#EAA800',
    secondary: '#FFF0CB',
  };
};
