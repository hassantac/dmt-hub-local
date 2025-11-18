import { useQuery } from '@tanstack/react-query';
import {
  DownChevronIconSVG,
  HistoryBarIconSVG,
  UPChevronIconSVG,
} from 'assets/icons';
import axios from 'axios';
import moment from 'moment';
import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Stack, XStack, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ITaskWorkLogApiResponse } from 'types & schemas/task/task.types';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography, { TypographyText } from 'ui/typography';
import dMoment from 'utils/dMoment.utils';

interface IPropsType {
  taskId?: number;
}

const ViewHistory: FC<IPropsType> = ({ taskId }) => {
  const [open, setOpen] = useState(true);

  const { data: workLogs, isLoading } = useQuery({
    queryKey: ['taskManagement/task/history/list', taskId],
    queryFn: async () =>
      axios.get(`/v1/taskManagement/task/history/list?taskId=${taskId}`),
    select: (res: AxiosApiResponse<ITaskWorkLogApiResponse>) =>
      res?.data?.result?.taskWorkLogList,
    enabled: !!taskId,
  });
  const [t] = useTranslation();
  return (
    <YStack
      bg='#F7F7F7'
      my='$22'
      py='$8'
      px='$12'
      br='$3'
      onPress={() => setOpen(!open)}
    >
      <XStack ai='center' jc='space-between'>
        <Typography size='$14' medium>
          {t('home.viewHistory')}
        </Typography>
        {open ? <UPChevronIconSVG /> : <DownChevronIconSVG />}
      </XStack>
      {open && (
        <XStack mt='$12'>
          {isLoading ? (
            <XStack w='100%' ai='center' jc='center'>
              <DefaultSpinner />
            </XStack>
          ) : (
            <YStack>
              {workLogs?.map((log, idx) => (
                <XStack key={log.id} mt={idx === 0 ? '$0' : '$-7'}>
                  {workLogs?.length - 1 > idx && (
                    <Stack>
                      <HistoryBarIconSVG />
                    </Stack>
                  )}
                  <YStack marginStart='$16' top='$-3'>
                    <Typography
                      $lgMobiles={{
                        fontSize: '$14',
                      }}
                      size='$12'
                      medium
                      col='$primary'
                    >
                      {dMoment(log.logDate).format('DD MMMM YYYY')}
                    </Typography>
                    <TypographyText
                      my='$6'
                      fontSize={'$12'}
                      $lgMobiles={{ fontSize: '$14' }}
                      medium
                      col='#686868'
                      numberOfLines={1}
                    >
                      {log?.activityType === 1
                        ? t('home.taskCreatedBy')
                        : log?.activityType === 8
                        ? t('home.taskClosedBy')
                        : log?.activityType === 9
                        ? t('home.taskReopenedBy')
                        : log?.activityType === 28
                        ? t('home.taskViewedBy')
                        : log?.activityType === 10
                        ? t('home.taskRequested')
                        : t('home.taskUpdatedBy')}
                      <Typography
                        fontSize={'$12'}
                        $lgMobiles={{ fontSize: '$14' }}
                        medium
                      >
                        {log?.user?.userNameEn}
                      </Typography>
                    </TypographyText>
                    {log?.activityType === 1 ? (
                      <XStack gap='$5'>
                        <TypographyText
                          fontSize={'$10'}
                          $lgMobiles={{ fontSize: '$12' }}
                          col='#E52323'
                          medium
                          numberOfLines={2}
                        >
                          {t('home.dueDate')}:
                        </TypographyText>
                        <TypographyText
                          fontSize={'$10'}
                          $lgMobiles={{ fontSize: '$12' }}
                          col='#E52323'
                          medium
                          numberOfLines={2}
                        >
                          {`${dMoment(
                            log.notes?.split(' ')?.shift(),
                            'DD-MM-YYYY'
                          ).format('DD MMMM YYYY')}`}
                        </TypographyText>
                      </XStack>
                    ) : log?.activityType === 3 ? (
                      <TypographyText
                        fontSize={'$10'}
                        $lgMobiles={{ fontSize: '$12' }}
                        medium
                        numberOfLines={2}
                      >
                        {`${t('home.taskProgress')} ${log?.notes}`}
                      </TypographyText>
                    ) : log?.activityType === 7 ? (
                      <TypographyText
                        fontSize={'$10'}
                        $lgMobiles={{ fontSize: '$12' }}
                        medium
                        numberOfLines={2}
                      >
                        {`${log?.notes} ${t('home.fileUploaded')}`}
                      </TypographyText>
                    ) : log?.activityType === 15 ? (
                      <TypographyText
                        fontSize={'$10'}
                        $lgMobiles={{ fontSize: '$12' }}
                        medium
                        numberOfLines={2}
                      >
                        {`${log?.notes} ${t('home.fileRemoved')}`}
                      </TypographyText>
                    ) : log?.activityType === 17 ? (
                      <TypographyText
                        fontSize={'$10'}
                        $lgMobiles={{ fontSize: '$12' }}
                        medium
                      >
                        {`${t('home.taskDueDate')} ${log?.notes}`}
                      </TypographyText>
                    ) : log?.activityType === 5 ? (
                      <TypographyText
                        fontSize={'$10'}
                        $lgMobiles={{ fontSize: '$12' }}
                        medium
                        numberOfLines={2}
                      >
                        {`${t('home.taskAssigned')} ${
                          log?.assignedMemebr?.userNameEn
                        }`}
                      </TypographyText>
                    ) : log?.activityType === 27 ? (
                      <TypographyText
                        fontSize={'$10'}
                        $lgMobiles={{ fontSize: '$12' }}
                        medium
                        numberOfLines={2}
                      >
                        {`${t('home.taskRating')} ${log?.notes}`}
                      </TypographyText>
                    ) : log?.activityType === 29 ? (
                      <TypographyText
                        fontSize={'$10'}
                        $lgMobiles={{ fontSize: '$12' }}
                        medium
                        numberOfLines={2}
                      >
                        {`${t('home.taskTitle')} ${log?.notes}`}
                      </TypographyText>
                    ) : (
                      <></>
                    )}
                  </YStack>
                </XStack>
              ))}
            </YStack>
          )}
        </XStack>
      )}
    </YStack>
  );
};

export default ViewHistory;
