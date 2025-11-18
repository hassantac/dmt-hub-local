import { AdminIconSvg, HashtagIconSvg, UserIconSvg } from 'assets/icons';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Circle, XStack, YStack } from 'tamagui';
import Typography from 'ui/typography';

interface IChannelItemProps {
  channelName: string;
  memberCount: number;
  iconColor: string;
  isAdmin?: boolean;
  unreadCount?: number;
  onPress?: VoidFunction;
}

const ChannelItem: FC<IChannelItemProps> = ({
  channelName,
  memberCount,
  iconColor,
  isAdmin = false,
  unreadCount,
  onPress,
}) => {
  const [t] = useTranslation();

  return (
    <XStack
      h='$68'
      w='100%'
      ai='center'
      gap='$12'
      px='$16'
      py='$14'
      bg='#FAFAFA'
      br='$8'
      onPress={onPress}
    >
      <Circle size='$40' bg={iconColor}>
        <HashtagIconSvg color='#FFFFFF' />
      </Circle>
      <YStack f={1} gap='$2'>
        <Typography size='$14' medium>
          {channelName}
        </Typography>
        <XStack gap='$14' ai='center'>
          <XStack gap='$4' ai='center'>
            <UserIconSvg />
            <Typography size='$12' medium col='#808080' tt='capitalize'>
              {memberCount} {t('slack.member')}
            </Typography>
          </XStack>
          {isAdmin && (
            <>
              <YStack h='$12' w='$1' bg='#D9D9D9' />
              <XStack gap='$4' ai='center'>
                <AdminIconSvg />
                <Typography size='$12' medium col='#808080' tt='capitalize'>
                  {t('slack.admin')}
                </Typography>
              </XStack>
            </>
          )}
        </XStack>
      </YStack>
      {unreadCount && unreadCount > 0 ? (
        <Circle
          minWidth='$24'
          minHeight='$16'
          br='$7'
          px='$10'
          py='$10'
          bg='$primary'
          ai='center'
          jc='center'
        >
          <Typography size='$10' semiBold col='#fff'>
            {unreadCount}
          </Typography>
        </Circle>
      ) : null}
    </XStack>
  );
};

export default ChannelItem;

