import {
  CalenderIcon,
  ChairmanTaskLocationIconSvg,
  EndTimeIconSvg,
  StartTimeIconSvg,
} from 'assets/icons';
import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { XStack, YStack } from 'tamagui';
import { IChairmanTaskDetail } from 'types & schemas/chairmanTasks/chairmanTasks.types';
import AvatarImage from 'ui/general/AvatarImage';
import Typography from 'ui/typography';
import dMoment from 'utils/dMoment.utils';

interface IPropsType {
  taskDetail?: IChairmanTaskDetail | null;
}

const ChairmanTaskMeetingDetail: FC<IPropsType> = ({ taskDetail }) => {
  const { t } = useTranslation();

  const [showAll, setShowAll] = useState(false);

  const participantsToShow = taskDetail?.participants?.slice(
    0,
    showAll ? taskDetail?.participants?.length : 3
  );

  if (!taskDetail?.scheduled) {
    return <></>;
  }

  return (
    <>
      <YStack boc='#F8F8F8' br='$3' bg='#F8F8F8' py='$25' px='$18' mb='$21'>
        <Typography size='$16' medium col='#000' mb='$17'>
          {t('task.meetingDetails')}
        </Typography>
        <XStack w='100%' ai='center' gap='$10' mb='$16'>
          <CalenderIcon />
          <YStack f={1}>
            <Typography size='$12' color='#899B9B'>
              {t('task.meetingDate')}
            </Typography>
            <Typography size='$14' medium>
              {taskDetail?.meetingDate
                ? dMoment(taskDetail?.createdOn).format('DD MMM YYYY')
                : '-- -- --'}
            </Typography>
          </YStack>
        </XStack>
        <XStack w='100%' ai='center' gap='$10' mb='$16'>
          <XStack f={1} ai='center' gap='$10'>
            <StartTimeIconSvg />
            <YStack f={1}>
              <Typography size='$12' color='#899B9B'>
                {t('task.startTime')}
              </Typography>
              <Typography size='$14' medium>
                {taskDetail?.startTime ?? '-- --'}
              </Typography>
            </YStack>
          </XStack>
          <XStack f={1} ai='center' gap='$10'>
            <EndTimeIconSvg />
            <YStack f={1}>
              <Typography size='$12' color='#899B9B'>
                {t('task.endTime')}
              </Typography>
              <Typography size='$14' medium>
                {taskDetail?.endTime ?? '-- --'}
              </Typography>
            </YStack>
          </XStack>
        </XStack>
        <XStack w='100%' ai='center' gap='$10' mb='$16'>
          <ChairmanTaskLocationIconSvg />
          <YStack f={1}>
            <Typography size='$12' color='#899B9B'>
              {t('task.location')}
            </Typography>
            <Typography size='$14' medium>
              {taskDetail?.location ?? ''}
            </Typography>
          </YStack>
        </XStack>
      </YStack>
      <YStack
        boc='#F8F8F8'
        br='$3'
        bg='#F8F8F8'
        pt='$25'
        pb='$9'
        px='$18'
        mb='$21'
      >
        <XStack ai='center' jc='space-between'>
          <XStack f={1}>
            <Typography size='$16' medium col='#000' mb='$17'>
              {`${t('task.participantsList')} (${
                taskDetail?.participants?.length || 0
              })`}
            </Typography>
          </XStack>
          {taskDetail?.participants?.length > 3 ? (
            <Typography
              size='$14'
              color='#0085FF'
              textDecorationLine='underline'
              medium
              onPress={() => {
                setShowAll(!showAll);
              }}
            >
              {showAll ? t('task.viewLess') : t('task.viewAll')}
            </Typography>
          ) : null}
        </XStack>
        <YStack>
          {participantsToShow?.map((val, idx) => (
            <XStack
              ai='center'
              pb='$17'
              gap='$8'
              bbw={idx === participantsToShow?.length - 1 ? 'unset' : '$1'}
              boc={idx === participantsToShow?.length - 1 ? 'unset' : '#EBEBEB'}
              mb={idx === participantsToShow?.length - 1 ? 'unset' : '$15'}
              key={val.userId}
            >
              <AvatarImage
                size='$40'
                docId={val?.profileImage?.externalDocumentId}
              />
              <YStack f={1}>
                <Typography size='$14' semiBold mb='$5'>
                  {val.userNameEn}
                </Typography>
                <Typography size='$12' col='#808080'>
                  {val.email}
                </Typography>
              </YStack>
              <XStack h='100%' ai='flex-start'>
                <XStack
                  px='$10'
                  py='$4'
                  br='$2'
                  bw='$1'
                  boc={val.required ? '#D51414' : '#318700'}
                  bg={val.required ? '#FFF3EF' : '#F1FFE9'}
                  ai='center'
                  jc='center'
                >
                  <Typography
                    size='$12'
                    medium
                    col={val.required ? '#D51414' : '#318700'}
                  >
                    {val.required ? t('task.required') : t('task.optional')}
                  </Typography>
                </XStack>
              </XStack>
            </XStack>
          ))}
        </YStack>
      </YStack>
    </>
  );
};

export default ChairmanTaskMeetingDetail;
