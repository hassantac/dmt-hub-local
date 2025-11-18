import {
  AddDateIcon,
  AttachedIconSvg,
  BookIconSVG,
  CheckDateIcon,
  GridIcon,
  HalfTimeIcon,
  QuarterTimeIcon,
  TimeClockIcon,
} from 'assets/icons';
import useTADownloadAttachment from 'hooks/useTADownloadAttachment';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { XStack, YStack } from 'tamagui';
import { ITAInboxDetailType } from 'types & schemas/inbox/inbox.types';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';
import dMoment from 'utils/dMoment.utils';

interface IPropsType {
  inboxData: ITAInboxDetailType;
}

const PermissionRequestInfo: FC<IPropsType> = ({ inboxData }) => {
  const { mutate: downloadAttachment, isPending } = useTADownloadAttachment();
  const [t] = useTranslation();
  return (
    <YStack bg='#F8F8F8' br='$3' py='$30' mt='$5' $lgMobiles={{ mt: '$17' }}>
      <XStack display='flex' flexWrap='wrap'>
        <XStack w='50%' px='$18' mb='$10' gap='$10' ai='center'>
          <AddDateIcon />
          <YStack gap={'$1'}>
            <Typography
              size={'$12'}
              fontWeight={400}
              ai={'center'}
              color={'#7D7D7D'}
            >
              {inboxData?.permissionReqAttributes?.forPeriod
                ? t('inbox.startDateOne')
                : t('inbox.permissionDate')}
            </Typography>
            <Typography size={'$12'} $lgMobiles={{ fontSize: '$13' }} medium>
              {inboxData?.startDate
                ? dMoment(inboxData?.startDate).format('DD MMM YYYY')
                : '-- -- --'}
            </Typography>
          </YStack>
        </XStack>
        {inboxData?.permissionReqAttributes?.forPeriod ? (
          <XStack
            w='50%'
            px='$18'
            mb='$5'
            $lgMobiles={{ mb: '$10' }}
            gap='$10'
            ai='center'
          >
            <CheckDateIcon />
            <YStack gap={'$1'}>
              <Typography
                size={'$12'}
                fontWeight={400}
                ai={'center'}
                color={'#7D7D7D'}
              >
                {t('inbox.endDate')}
              </Typography>
              <Typography size={'$13'} medium>
                {inboxData?.endDate
                  ? dMoment(inboxData?.endDate).format('DD MMM YYYY')
                  : '-- -- --'}
              </Typography>
            </YStack>
          </XStack>
        ) : (
          <XStack
            w='50%'
            px='$18'
            mb='$5'
            $lgMobiles={{ mb: '$10' }}
            gap='$10'
            ai='center'
          >
            <TimeClockIcon />
            <YStack gap={'$1'}>
              <Typography
                size={'$12'}
                fontWeight={400}
                ai={'center'}
                color={'#7D7D7D'}
              >
                {t('inbox.totalTime')}
              </Typography>
              <Typography size={'$13'} medium>
                {inboxData?.permissionReqAttributes?.totalTime}
              </Typography>
            </YStack>
          </XStack>
        )}
        {inboxData?.permissionReqAttributes?.fullDay ? (
          <XStack
            w='50%'
            px='$18'
            mb='$5'
            $lgMobiles={{ mb: '$10' }}
            gap='$10'
            ai='center'
          >
            <GridIcon />
            <YStack gap={'$1'}>
              <Typography
                size={'$12'}
                fontWeight={400}
                ai={'center'}
                color={'#7D7D7D'}
              >
                {t('inbox.fullDay')}
              </Typography>
              <Typography size={'$13'} medium>
                {t('inbox.yes')}
              </Typography>
            </YStack>
          </XStack>
        ) : inboxData?.permissionReqAttributes?.flexible ? (
          <>
            <XStack
              w='50%'
              px='$18'
              mb='$5'
              $lgMobiles={{ mb: '$10' }}
              gap='$10'
              ai='center'
            >
              <HalfTimeIcon />
              <YStack gap={'$1'}>
                <Typography
                  size={'$12'}
                  fontWeight={400}
                  ai={'center'}
                  color={'#7D7D7D'}
                >
                  {t('inbox.duration')}
                </Typography>
                <Typography size={'$13'} medium>
                  {`${inboxData?.permissionReqAttributes?.flexibilePermissionDuration} Min's`}
                </Typography>
              </YStack>
            </XStack>
            <XStack
              w='50%'
              px='$18'
              mb='$5'
              $lgMobiles={{ mb: '$10' }}
              gap='$10'
              ai='center'
            >
              <GridIcon />
              <YStack gap={'$1'}>
                <Typography
                  size={'$12'}
                  fontWeight={400}
                  ai={'center'}
                  color={'#7D7D7D'}
                >
                  {t('inbox.flexible')}
                </Typography>
                <Typography size={'$13'} medium>
                  {t('inbox.yes')}
                </Typography>
              </YStack>
            </XStack>
          </>
        ) : (
          <>
            <XStack
              w='50%'
              px='$18'
              mb='$5'
              $lgMobiles={{ mb: '$10' }}
              gap='$10'
              ai='center'
            >
              <HalfTimeIcon />
              <YStack gap='$1'>
                <Typography
                  size='$12'
                  fontWeight={400}
                  ai='center'
                  color='#7D7D7D'
                >
                  {t('inbox.fromTime')}
                </Typography>
                <Typography size={'$13'} medium>
                  {inboxData?.startTime
                    ? dMoment(inboxData?.startTime).format('HH:mm')
                    : '-- --'}
                </Typography>
              </YStack>
            </XStack>
            <XStack
              w='50%'
              px='$18'
              mb='$5'
              $lgMobiles={{ mb: '$10' }}
              gap='$10'
              ai='center'
            >
              <QuarterTimeIcon />
              <YStack gap={'$1'}>
                <Typography
                  size={'$12'}
                  fontWeight={400}
                  ai={'center'}
                  color={'#7D7D7D'}
                >
                  {t('inbox.toTime')}
                </Typography>
                <Typography size={'$13'} medium>
                  {inboxData?.endTime
                    ? dMoment(inboxData?.endTime).format('HH:mm')
                    : '-- --'}
                </Typography>
              </YStack>
            </XStack>
          </>
        )}
        {inboxData?.permissionReqAttributes?.forPeriod && (
          <XStack
            w='50%'
            px='$18'
            mb='$5'
            $lgMobiles={{ mb: '$10' }}
            gap='$10'
            ai='center'
          >
            <TimeClockIcon />
            <YStack gap={'$1'}>
              <Typography
                size={'$12'}
                fontWeight={400}
                ai={'center'}
                color={'#7D7D7D'}
              >
                {t('inbox.totalTime')}
              </Typography>
              <Typography size={'$13'} medium>
                {inboxData?.permissionReqAttributes?.totalTime}
              </Typography>
            </YStack>
          </XStack>
        )}
        <XStack w='100%' px='$18' mb='$5' $lgMobiles={{ mb: '$10' }} gap='$10'>
          <BookIconSVG />
          <YStack f={1} gap={'$1'}>
            <Typography
              size={'$12'}
              fontWeight={400}
              ai={'center'}
              color={'#7D7D7D'}
            >
              {t('inbox.remarksOne')}
            </Typography>
            <Typography size={'$13'} medium>
              {inboxData?.remarks || t('inbox.noRemarksAdded')}
            </Typography>
          </YStack>
        </XStack>
        {!!inboxData?.fileExtension ? (
          <XStack
            w='100%'
            px='$18'
            mb='$5'
            $lgMobiles={{ mb: '$10' }}
            gap='$10'
            ai='center'
          >
            <AttachedIconSvg />
            <YStack
              gap={'$1'}
              onPress={() =>
                downloadAttachment({
                  requestId: inboxData?.requestInfo?.requestId,
                  serviceType: inboxData?.requestInfo?.serviceType,
                  fileExtension: inboxData?.fileExtension!,
                })
              }
              disabled={isPending}
            >
              <Typography
                size={'$12'}
                fontWeight={400}
                ai={'center'}
                color={'#7D7D7D'}
              >
                {t('inbox.attachmentOne')}
              </Typography>
              <XStack ai='center' gap='$10'>
                <Typography
                  size={'$14'}
                  medium
                  color={'#0085FF'}
                  textDecorationLine='underline'
                >
                  {t('inbox.download')}
                </Typography>
                {isPending && <DefaultSpinner />}
              </XStack>
            </YStack>
          </XStack>
        ) : null}
      </XStack>
    </YStack>
  );
};

export default PermissionRequestInfo;
