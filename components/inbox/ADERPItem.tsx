import { router } from 'expo-router';
import { FC } from 'react';
import { Circle, XStack, XStackProps, YStack } from 'tamagui';
import { IADERPDetails } from 'types & schemas/aderp/aderp.types';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import Typography, { TypographyText } from 'ui/typography';
import dMoment from 'utils/dMoment.utils';
import { getEntityNameAndColor } from 'utils/getEntitiesColors';
import { getNameColorSync } from 'utils/getNameInitials';

interface IPropsType {
  ContainerProps?: XStackProps;
  aderpData: Partial<IADERPDetails>;
  isFromDashboard?: boolean;
}

const ADERPItem: FC<IPropsType> = ({
  ContainerProps = {},
  aderpData,
  isFromDashboard = false,
}) => {
  const { initials, color } = getNameColorSync(aderpData?.fromUser!);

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
          pathname: `/private/inbox/aderp-detail/${aderpData?.notificationId}`,
          params: {
            aderpData: JSON.stringify(aderpData),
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
              titleEn={aderpData?.fromUser}
              titleAr={aderpData?.fromUser}
            />
          </TypographyText>
          <Typography size='$12' semiBold col='#888888'>
            {dMoment(aderpData?.requestDate).format('DD MMM YY')}
          </Typography>
        </XStack>
        <XStack w='100%' ai='flex-start' gap='$10'>
          <YStack ai='flex-start' gap='$4' f={1} paddingEnd={'$10'}>
            <Typography
              size='$12'
              semiBold
              color='$primary'
              wordWrap='break-word'
              w='100%'
            >
              {aderpData?.notificationId}
            </Typography>

            <Typography
              size='$12'
              semiBold
              color={aderpData?.wfColor || '#000000'}
              w='100%'
              wordWrap='break-word'
              px='10'
            >
              {aderpData?.displayName}
            </Typography>
          </YStack>
          {!!aderpData?.orgId &&
          getEntityNameAndColor(aderpData?.orgId)?.name ? (
            <XStack
              px='$6'
              py='$2'
              br={6}
              ai='center'
              jc='center'
              bg={getEntityNameAndColor(aderpData?.orgId)?.color ?? '#287DB3'}
              marginStart='$10'
              flexShrink={0}
            >
              <Typography size='$10' medium color='#fff' flexShrink={0}>
                {getEntityNameAndColor(aderpData?.orgId)?.name}
              </Typography>
            </XStack>
          ) : null}
        </XStack>
      </YStack>
    </XStack>
  );
};

export default ADERPItem;
