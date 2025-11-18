import { HashtagIconSvg, UserIconSvg } from 'assets/icons';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Circle, XStack, YStack } from 'tamagui';
import Typography from 'ui/typography';

interface IChannelCardProps {
  channelName: string;
  memberCount: number;
  iconColor: string;
  onPress?: VoidFunction;
}

const ChannelCard: FC<IChannelCardProps> = ({
  channelName,
  memberCount,
  iconColor,
  onPress,
}) => {
  const [t] = useTranslation();

  return (
    <YStack
      w='$153'
      h='$127'
      bg='#FAFAFA'
      br='$8'
      p='$16'
      gap='$16'
      onPress={onPress}
    >
      <Circle size='$40' bg={iconColor}>
        <HashtagIconSvg color='#FFFFFF' />
      </Circle>
      <YStack gap='$4'>
        <Typography size='$16' numberOfLines={1}>
          {channelName}
        </Typography>
        <XStack gap='$4' ai='center'>
          <UserIconSvg />
          <Typography size='$12' medium col='#808080' tt='capitalize'>
            {memberCount} {t('slack.member')}
          </Typography>
        </XStack>
      </YStack>
    </YStack>
  );
};

export default ChannelCard;

