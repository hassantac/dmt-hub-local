import { HashtagIconSvg, SearchIconSVG, UserIconSvg } from 'assets/icons';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Circle, XStack, YStack } from 'tamagui';
import IconButton from 'ui/general/IconButton';
import Typography from 'ui/typography';

export interface IChannelHeaderProps {
  channelName: string;
  memberCount: number;
  iconColor: string;
  onSearch?: VoidFunction;
}

const ChannelHeader: FC<IChannelHeaderProps> = ({
  channelName,
  memberCount,
  iconColor,
  onSearch,
}) => {
  const [t] = useTranslation();

  return (
    <XStack
      w='100%'
      h='$68'
      bg='#FAFAFA'
      br='$8'
      px='$16'
      py='$14'
      ai='center'
      gap='$12'
    >
      {/* Channel Icon */}
      <Circle size='$40' bg={iconColor}>
        <HashtagIconSvg color='#FFFFFF' />
      </Circle>

      {/* Channel Info */}
      <YStack f={1} gap='$4'>
        <Typography size='$14' medium>
          {channelName}
        </Typography>
        <XStack gap='$4' ai='center'>
          <UserIconSvg />
          <Typography size='$12' medium col='#808080' tt='capitalize'>
            {memberCount} {t('slack.member')}
          </Typography>
        </XStack>
      </YStack>

      {/* Search Button */}
      {onSearch && (
        <IconButton
          icon={SearchIconSVG}
          onPress={onSearch}
          size='small'
          bg='#F7F7F7'
        />
      )}
    </XStack>
  );
};

export default ChannelHeader;

