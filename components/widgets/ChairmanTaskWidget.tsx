import {
  CompleteArrowIcon,
  DelayIcon,
  InProgressArrowIcon,
} from 'assets/icons';
import { router } from 'expo-router';
import useCDWidgetPrivilege from 'hooks/useCDWidgetPrivilege';
import useChairmanRequestCounts from 'hooks/useChairmainRequestCounts';
import useChairmanTaskStatuses from 'hooks/useChairmanTaskStatuses';
import { find, map, sum } from 'lodash';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, XStack } from 'tamagui';
import { YStack } from 'tamagui';
import SemicircleProgress from 'ui/general/SemiCircularProgressGraph';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';
import ErrorWidget from './ErrorWidget';

const ChairmanTaskWidget = ({ ContainerProps = {} }) => {
  const [t] = useTranslation();

  const { CDWidgetPrivilege, isError, refetch, isRefetching, isLoading } =
    useCDWidgetPrivilege();

  const { taskCounts: allTaskCounts } = useChairmanRequestCounts({
    requestTypeId:
      CDWidgetPrivilege?.taskManagement && CDWidgetPrivilege?.emiratiAffairs
        ? 0
        : CDWidgetPrivilege?.taskManagement
        ? 1
        : 2,
    enabled: !!CDWidgetPrivilege,
  });
  const { taskCounts: taskManagementCount } = useChairmanRequestCounts({
    requestTypeId: 1,
    enabled: !!CDWidgetPrivilege && CDWidgetPrivilege?.taskManagement,
  });
  const { taskCounts: emiratiAffairsCount } = useChairmanRequestCounts({
    requestTypeId: 2,
    enabled: !!CDWidgetPrivilege && CDWidgetPrivilege?.emiratiAffairs,
  });
  const { statusList } = useChairmanTaskStatuses();

  const newAllTaskData = useMemo(
    () => ({
      totalTasks: sum(map(allTaskCounts, 'count')),
      list: allTaskCounts.map(val => ({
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
    [allTaskCounts, statusList]
  );

  const newTaskManagementData = useMemo(
    () => ({
      totalTasks: sum(map(taskManagementCount, 'count')),
      list: taskManagementCount.map(val => ({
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
    [taskManagementCount, statusList]
  );

  const newEmiratiData = useMemo(
    () => ({
      totalTasks: sum(map(emiratiAffairsCount, 'count')),
      list: emiratiAffairsCount.map(val => ({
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
    [emiratiAffairsCount, statusList]
  );

  if (isError) {
    return (
      <ErrorWidget
        title={t('task.chairmanTasks')}
        ContainerProps={ContainerProps}
        onReconnect={refetch}
        isLoading={isLoading || isRefetching}
      />
    );
  }

  if (CDWidgetPrivilege?.taskManagement || CDWidgetPrivilege?.emiratiAffairs) {
    return (
      <YStack {...ContainerProps}>
        <YStack
          f={1}
          h='100%'
          pos='relative'
          onPress={() => {
            if (CDWidgetPrivilege?.taskManagement) {
              router.navigate('/private/chairmanTasks');
            } else if (CDWidgetPrivilege?.emiratiAffairs) {
              router.navigate({
                pathname: '/private/chairmanTasks',
                params: { requestTypeId: 2 },
              });
            }
          }}
        >
          <Image
            source={require('assets/images/chairman-task-widget.png')}
            pos='absolute'
            top='$0'
            b='$0'
            br='$3'
            l='$0'
            r='$0'
            w='100%'
            h='100%'
            scaleX={i18n.language === 'ar' ? -1 : 1}
          />
          <YStack w='100%' px='$12' pt='$22' pb='$30'>
            <XStack ai='center' justifyContent='space-between' mb='$30'>
              <YStack>
                <Typography
                  $lgMobiles={{ fontSize: '$16' }}
                  fontSize='$14'
                  medium
                  col='white'
                  mb='$2'
                >
                  {t('task.chairmanTasks')}
                </Typography>
                <Typography size='$14' col='#BFBFBF'>
                  {t('task.last30Days')}
                </Typography>
              </YStack>
              <SemicircleProgress
                segments={newAllTaskData?.list ?? []}
                size={130}
                gapSize={0}
                strokeWidth={13}
                centerText={`${newAllTaskData?.totalTasks}`}
                centerSubtext={t('task.totalRequests')}
                CenterTextContainer={{ b: '$-2', gap: '$0' }}
                CenterTextProps={{ color: '#fff', fontSize: '$22' }}
                CenterSubTextProps={{
                  color: 'rgba(253,253,253,0.6)',
                  fontSize: '$12',
                }}
              />
            </XStack>
            {CDWidgetPrivilege?.taskManagement ? (
              <>
                <XStack ai='center' gap='$10' mb='$14'>
                  <Typography size='$16' medium col='white'>
                    {t('task.taskManagement')}
                  </Typography>
                  <XStack
                    minWidth='$22'
                    minHeight='$22'
                    p='$4'
                    br='$13'
                    ai='center'
                    jc='center'
                    aspectRatio={1}
                    bg='white'
                  >
                    <Typography size='$10' semiBold>
                      {newTaskManagementData?.totalTasks}
                    </Typography>
                  </XStack>
                </XStack>
                <XStack p='$12' bg='white' br='$3' gap='$12' mb='$18'>
                  {newTaskManagementData?.list?.map(val => (
                    <YStack
                      f={1}
                      flexShrink={0}
                      ai='center'
                      jc='center'
                      key={val.statusId}
                    >
                      <XStack gap='$4' ai='center' jc='center' mb='$2'>
                        {val.statusId === 1 ? (
                          <InProgressArrowIcon />
                        ) : val.statusId === 2 ? (
                          <CompleteArrowIcon />
                        ) : (
                          <DelayIcon />
                        )}
                        <Typography size='$12' col='#5C5C5C'>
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
              </>
            ) : null}
            {CDWidgetPrivilege?.emiratiAffairs ? (
              <>
                <XStack ai='center' gap='$10' mb='$14'>
                  <Typography size='$16' medium col='white'>
                    {t('task.emiratiAffairs')}
                  </Typography>
                  <XStack
                    minWidth='$22'
                    minHeight='$22'
                    p='$4'
                    br='$13'
                    ai='center'
                    jc='center'
                    aspectRatio={1}
                    bg='white'
                  >
                    <Typography size='$10' semiBold>
                      {newEmiratiData?.totalTasks}
                    </Typography>
                  </XStack>
                </XStack>
                <XStack
                  p='$12'
                  bg='white'
                  br='$3'
                  gap='$12'
                  onPress={ev => {
                    ev.stopPropagation();
                    router.navigate({
                      pathname: '/private/chairmanTasks',
                      params: { requestTypeId: 2 },
                    });
                  }}
                >
                  {newEmiratiData?.list?.map(val => (
                    <YStack
                      f={1}
                      flexShrink={0}
                      ai='center'
                      jc='center'
                      key={val.statusId}
                    >
                      <XStack gap='$4' ai='center' jc='center' mb='$2'>
                        {val.statusId === 1 ? (
                          <InProgressArrowIcon />
                        ) : val.statusId === 2 ? (
                          <CompleteArrowIcon />
                        ) : (
                          <DelayIcon />
                        )}
                        <Typography size='$12' col='#5C5C5C'>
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
              </>
            ) : null}
          </YStack>
        </YStack>
      </YStack>
    );
  }

  return <></>;
};

export default ChairmanTaskWidget;
