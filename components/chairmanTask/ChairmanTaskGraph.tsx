import {
  CompleteArrowIcon,
  DelayIcon,
  InProgressArrowIcon,
} from 'assets/icons';
import useChairmanRequestCounts from 'hooks/useChairmainRequestCounts';
import useChairmanTaskStatuses from 'hooks/useChairmanTaskStatuses';
import { find, map, sum } from 'lodash';
import { FC, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { XStack, YStack } from 'tamagui';
import SemiCircularProgressGraph from 'ui/general/SemiCircularProgressGraph';
import Typography from 'ui/typography';

interface IPropsType {
  requestType: number;
}

const ChairmanTaskGraph: FC<IPropsType> = ({ requestType }) => {
  const [t] = useTranslation();

  const { taskCounts } = useChairmanRequestCounts({
    requestTypeId: requestType,
  });
  const { statusList } = useChairmanTaskStatuses();

  const newTaskData = useMemo(
    () => ({
      totalTasks: sum(map(taskCounts, 'count')),
      list: taskCounts.map(val => ({
        ...val,
        statusName: find(statusList, { value: `${val.statusId}` })?.label ?? '',
        color:
          val.statusId === 1
            ? '#FFAE61'
            : val.statusId === 2
            ? '#008502'
            : '#DF2F33',
      })),
    }),
    [taskCounts, statusList]
  );

  return (
    <YStack bg='white' br='$4'>
      <YStack px='$16' py='$24'>
        <Typography size='$22' semiBold color='#353131'>
          {t('task.last30Days')}
        </Typography>
        <YStack ai={'center'} jc={'center'} pt='$14'>
          <SemiCircularProgressGraph
            segments={newTaskData?.list ?? []}
            size={250}
            centerText={`${newTaskData?.totalTasks}`}
            centerSubtext={t('task.totalRequests')}
          />
        </YStack>
      </YStack>
      <YStack pt='$14' pb='$5'>
        <XStack p='$12' gap='$12' justifyContent='space-between'>
          {newTaskData?.list?.map(val => (
            <YStack key={val.statusId} ai='center' jc='center'>
              <XStack gap='$4' ai='center' mb='$2'>
                {val.statusId === 1 ? (
                  <InProgressArrowIcon />
                ) : val.statusId === 2 ? (
                  <CompleteArrowIcon />
                ) : (
                  <DelayIcon />
                )}
                <Typography size={'$12'} col={'#5C5C5C'}>
                  {val.statusName}
                </Typography>
              </XStack>
              <XStack gap='$4'>
                <Typography size={'$16'} col={'#060606'} semiBold>
                  {val.count}
                </Typography>
                <XStack
                  ai='center'
                  jc='center'
                  py='$2'
                  px='$4'
                  br='$1'
                  bg={val.color}
                >
                  <Typography size={'$12'} col={'#fff'} semiBold>
                    {val.percentage}%
                  </Typography>
                </XStack>
              </XStack>
            </YStack>
          ))}
        </XStack>
      </YStack>
    </YStack>
  );
};

export default ChairmanTaskGraph;
