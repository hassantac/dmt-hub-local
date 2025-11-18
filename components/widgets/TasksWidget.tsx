import BottomSheet from '@gorhom/bottom-sheet';
import { useQuery } from '@tanstack/react-query';
import { AddTaskIconSvg } from 'assets/icons';
import axios from 'axios';
import { router } from 'expo-router';
import { Dispatch, FC, RefObject, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, XStack, YStack, YStackProps } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ITaskCounts, ITaskWidgetType } from 'types & schemas/task/task.types';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';

type IPropsType = {
  widgetType?: ITaskWidgetType | null;
  setWidgetType: Dispatch<SetStateAction<ITaskWidgetType | null>>;
  resetFunc?: VoidFunction;
  ContainerProps?: YStackProps;
  renderOn?: 'home' | 'tasks';
  bottomSheetRef: RefObject<BottomSheet>;
};

const TasksWidget: FC<IPropsType> = ({
  ContainerProps = {},
  renderOn = 'home',
  resetFunc = () => {},
  bottomSheetRef,
  setWidgetType,
  widgetType = 'GeneralTask',
}) => {
  const [t] = useTranslation();

  const { data: tasksData, isLoading } = useQuery({
    queryKey: ['taskManagement/task/counts', widgetType],
    queryFn: async () =>
      axios.get(`/v1/taskManagement/task/counts?widgetType=${widgetType}`),
    select: (res: AxiosApiResponse<ITaskCounts>) => res?.data?.result,
  });

  return (
    <>
      <YStack {...ContainerProps}>
        {renderOn === 'home' && (
          <YStack ai={'flex-start'}>
            <Typography size='$18' semiBold mb='$16'>
              {t('home.tasks')}
            </Typography>
          </YStack>
        )}
        <XStack ai='center' jc='center' gap='$9'>
          <YStack
            onPress={() => {
              setWidgetType('GeneralTask');
              setTimeout(() => {
                bottomSheetRef?.current?.expand();
              }, 300);
            }}
            f={1}
            h='$95'
            pos='relative'
            br='$2'
          >
            <Image
              br='$2'
              source={require('assets/images/add-task.png')}
              pos='absolute'
              top='$0'
              b='$0'
              l='$0'
              r='$0'
              w='100%'
              h='100%'
              scaleX={i18n.language === 'ar' ? -1 : 1}
            />
            <YStack
              h='100%'
              w='100%'
              px='$10'
              py='$12'
              ai={'flex-start'}
              jc='space-between'
            >
              <AddTaskIconSvg />
              <Typography size='$14' col='#D4E5FA'>
                {t('home.addNew')}
              </Typography>
            </YStack>
          </YStack>
          <YStack
            f={1}
            h='$95'
            pos='relative'
            br='$2'
            onPress={() => {
              const receivedCode = 2;
              if (renderOn === 'home') {
                router.navigate(
                  `/private/task?filter=${receivedCode}&widgetType=GeneralTask`
                );
              } else {
                if (!!resetFunc) {
                  resetFunc();
                }
                router.setParams({ filter: receivedCode });
              }
            }}
          >
            <Image
              br='$2'
              source={require('assets/images/receive-task.png')}
              pos='absolute'
              top='$0'
              b='$0'
              l='$0'
              r='$0'
              w='100%'
              h='100%'
              scaleX={i18n.language === 'ar' ? -1 : 1}
            />
            <YStack h='100%' w='100%' px='$10' pt='$22' ai={'flex-start'}>
              {isLoading ? (
                <DefaultSpinner />
              ) : (
                <Typography size='$30' semiBold col='white' mb='$8'>
                  {tasksData?.myInbox}
                </Typography>
              )}

              <Typography size='$14' col='#D4E5FA'>
                {t('home.Received')}
              </Typography>
            </YStack>
          </YStack>
          <YStack
            f={1}
            h='$95'
            pos='relative'
            br='$2'
            onPress={() => {
              const sentCode = 1;
              if (renderOn === 'home') {
                router.navigate(
                  `/private/task?filter=${sentCode}&widgetType=GeneralTask`
                );
              } else {
                if (!!resetFunc) {
                  resetFunc();
                }
                router.setParams({ filter: sentCode });
              }
            }}
          >
            <Image
              br='$2'
              source={require('assets/images/sent-task.png')}
              pos='absolute'
              top='$0'
              b='$0'
              l='$0'
              r='$0'
              w='100%'
              h='100%'
              scaleX={i18n.language === 'ar' ? -1 : 1}
            />
            <YStack h='100%' w='100%' px='$10' pt='$22' ai={'flex-start'}>
              {isLoading ? (
                <DefaultSpinner />
              ) : (
                <Typography size='$30' semiBold col='white' mb='$8'>
                  {tasksData?.createdByMe}
                </Typography>
              )}
              <Typography size='$14' col='#D4E5FA'>
                {t('home.Sent')}
              </Typography>
            </YStack>
          </YStack>
        </XStack>
      </YStack>
    </>
  );
};

export default TasksWidget;
