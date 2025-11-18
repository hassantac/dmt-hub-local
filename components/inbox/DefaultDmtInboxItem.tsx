import { router } from 'expo-router';
import { FC } from 'react';
import { Circle, XStack, XStackProps, YStack } from 'tamagui';
import { IDmtInboxType } from 'types & schemas/inbox/inbox.types';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import Typography, { TypographyText } from 'ui/typography';
import dMoment from 'utils/dMoment.utils';
import { getDmtStatusColor } from 'utils/getDmtInboxStatusColor';
import { getNameColorSync } from 'utils/getNameInitials';

interface IPropsType {
  ContainerProps?: XStackProps;
  inboxData: Partial<IDmtInboxType>;
  isFromDashboard?: boolean;
}

const DefaultDmtInboxItem: FC<IPropsType> = ({
  ContainerProps = {},
  inboxData,
  isFromDashboard = false,
}) => {
  const { initials, color } = getNameColorSync(inboxData?.creator?.userNameEn!);

  const { color: statusColor } = getDmtStatusColor(
    inboxData?.service?.serviceNameEn!
  );

  return (
    <XStack
      gap='$13'
      pt='$17'
      pb='$13'
      bbw='$1'
      boc='#EBEBEB'
      ai='center'
      onPress={() =>
        router.navigate({
          pathname: `/private/inbox/dmt-detail/${inboxData?.requestId}`,
          params: {
            hearingId: inboxData?.hearingId,
            navigatingFrom: isFromDashboard ? 'dashboard' : 'inbox',
          },
        })
      }
      {...ContainerProps}
    >
      <Circle size='$46' bg={color}>
        <Typography size='$16' semiBold col='white'>
          {initials}
        </Typography>
      </Circle>
      <YStack f={1}>
        <XStack w='100%' jc='space-between' ai='center' gap='$6' mb='$5'>
          <TypographyText f={1} fontSize='$14' semiBold numberOfLines={1}>
            <LanguageContentSwitcher
              titleEn={inboxData?.creator?.userNameEn}
              titleAr={inboxData?.creator?.userNameAr}
            />
          </TypographyText>
          <Typography size='$12' semiBold col='#888888'>
            {dMoment(inboxData?.creationDate).format('DD-MMM-YY')}
          </Typography>
        </XStack>
        <XStack ai='center' gap='$4' f={1}>
          <Typography size='$12' semiBold color='$primary'>
            {inboxData?.requestNumber}
          </Typography>
          <Typography size='$12' semiBold color='#808080'>
            -
          </Typography>
          <XStack f={1}>
            <Typography size='$12' semiBold color='#808080'>
              <LanguageContentSwitcher
                titleEn={inboxData?.currentStep?.stepNameEn}
                titleAr={inboxData?.currentStep?.stepNameAr}
              />
            </Typography>
          </XStack>
        </XStack>
        <XStack gap='$5' ai='center' f={1}>
          <Circle size='$6' bg={statusColor} />
          <XStack f={1}>
            <Typography size='$12' medium col={statusColor}>
              <LanguageContentSwitcher
                titleEn={inboxData?.service?.serviceNameEn}
                titleAr={inboxData?.service?.serviceNameAr}
              />
            </Typography>
          </XStack>
        </XStack>
      </YStack>
    </XStack>
  );
};

export default DefaultDmtInboxItem;
