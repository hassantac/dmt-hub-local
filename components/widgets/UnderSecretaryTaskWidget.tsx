import BottomSheet from '@gorhom/bottom-sheet';
import {
  AddSecretaryTaskIconSvg,
  CompleteArrowIcon,
  DelayIcon,
  InProgressArrowIcon,
} from 'assets/icons';
import { router } from 'expo-router';
import useChairmanTaskStatuses from 'hooks/useChairmanTaskStatuses';
import useUSTaskCounts from 'hooks/useUSTaskCounts';
import useUSWidgetPrivilege from 'hooks/useUsWidgetPrivilege';
import { find, map, sum } from 'lodash';
import { Dispatch, FC, RefObject, SetStateAction, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, XStack, YStackProps } from 'tamagui';
import { YStack } from 'tamagui';
import SemicircleProgress from 'ui/general/SemiCircularProgressGraph';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';
import ErrorWidget from './ErrorWidget';
import { ITaskWidgetType } from 'types & schemas/task/task.types';

interface IPropsType {
  setWidgetType: Dispatch<SetStateAction<ITaskWidgetType | null>>;
  bottomSheetRef: RefObject<BottomSheet>;
  ContainerProps?: YStackProps;
}

const UnderSecretaryTaskWidget: FC<IPropsType> = ({
  ContainerProps = {},
  bottomSheetRef,
  setWidgetType,
}) => {
  const [t] = useTranslation();

  const { USWidgetPrivilege, isLoading, isError, isRefetching, refetch } =
    useUSWidgetPrivilege();

  const { taskCounts } = useUSTaskCounts({
    enabled: USWidgetPrivilege,
    widgetType: 'US',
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

  if (isError) {
    return (
      <ErrorWidget
        title={t('task.underSecretaryDirection')}
        ContainerProps={ContainerProps}
        onReconnect={refetch}
        isLoading={isLoading || isRefetching}
      />
    );
  }

  if (!USWidgetPrivilege) {
    return <></>;
  }

  return (
    <YStack
      {...ContainerProps}
      onPress={() => {
        router.navigate('/private/task?filter=2&widgetType=US');
      }}
    >
      <YStack f={1} h='100%' pos='relative'>
        <Image
          source={require('assets/images/under-secretary-task-widget.png')}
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
        <YStack w='100%' px='$12' py='$16'>
          <XStack ai='center' justifyContent='space-between' mb='$11'>
            <YStack f={1}>
              <Typography
                $lgMobiles={{ fontSize: '$14' }}
                fontSize='$13'
                medium
                col='white'
                mb='$10'
              >
                {t('task.underSecretaryDirection')}
              </Typography>
              <XStack jc='flex-start'>
                <XStack
                  br='$5'
                  ai='center'
                  gap='$8'
                  h='$24'
                  py='$1'
                  px='$6'
                  bg='white'
                  onPress={ev => {
                    ev.stopPropagation();
                    setWidgetType('US');
                    setTimeout(() => {
                      bottomSheetRef.current?.expand();
                    }, 300);
                  }}
                >
                  <AddSecretaryTaskIconSvg />
                  <Typography size='$12' medium col='#533B55'>
                    {t('home.addNew')}
                  </Typography>
                </XStack>
              </XStack>
            </YStack>
            <SemicircleProgress
              segments={newTaskData?.list ?? []}
              size={130}
              gapSize={0}
              strokeWidth={13}
              centerText={`${newTaskData?.totalTasks}`}
              centerSubtext={t('task.totalRequests')}
              CenterTextContainer={{ b: '$-2', gap: '$0' }}
              CenterTextProps={{ color: '#fff', fontSize: '$22' }}
              CenterSubTextProps={{
                color: 'rgba(253,253,253,0.6)',
                fontSize: '$12',
              }}
            />
          </XStack>
          <XStack p='$12' bg='white' br='$3' gap='$12'>
            {newTaskData?.list?.map(val => (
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
        </YStack>
      </YStack>
    </YStack>
  );
};

export default UnderSecretaryTaskWidget;
