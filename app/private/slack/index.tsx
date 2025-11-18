import { PlusIconSvg, SearchIconSVG } from 'assets/icons';
import ChannelCard from 'components/slack/ChannelCard';
import ChannelItem from 'components/slack/ChannelItem';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import IconButton from 'ui/general/IconButton';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography from 'ui/typography';

// Mock data for channels
const generalChannels = [
  { id: '1', name: '#welcome', members: 10, color: '#FF6B6B' },
  { id: '2', name: '#onboarding', members: 8, color: '#9B6BFF' },
  { id: '3', name: '#welcome', members: 10, color: '#FF6BFF' },
];

const dmtChannels = [
  {
    id: '4',
    name: '#announcements',
    members: 123,
    color: '#9B6BFF',
    unreadCount: 10,
  },
  { id: '5', name: '#chairman', members: 16, color: '#FFB84D', isAdmin: true },
  { id: '6', name: '#daily task', members: 16, color: '#FF6B6B' },
  { id: '7', name: '#daily task', members: 16, color: '#4DFF6B' },
  { id: '8', name: '#meetings', members: 16, color: '#FF6BFF', isAdmin: true },
  { id: '9', name: '#daily task', members: 16, color: '#FFB84D', isAdmin: true },
];

const SlackChannels = () => {
  const { top } = useSafeAreaInsets();
  const [t] = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');

  const handleChannelPress = (channelId: string) => {
    // Navigation to channel details will be implemented here
    console.log('Channel pressed:', channelId);
  };

  const handleCreateChannel = () => {
    // Navigation to create channel screen will be implemented here
    console.log('Create channel pressed');
  };

  return (
    <YStack f={1} pt={top} bg='white'>
      <PrimaryHeader
        title={t('slack.channel')}
        hasBackBtn
        hasRightAction
        rightAction={
          <IconButton icon={PlusIconSvg} onPress={handleCreateChannel} />
        }
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        <YStack px='$16' py='$16' gap='$16'>
          {/* Search Bar */}
          <XStack
            h='$40'
            bg='#F7F7F7'
            br='$8'
            px='$13'
            ai='center'
            gap='$12'
          >
            <SearchIconSVG />
            <Typography size='$14' col='#767676'>
              {t('slack.searchChannel')}
            </Typography>
          </XStack>

          {/* General Section */}
          <YStack gap='$16'>
            <Typography size='$14' medium col='#808080' tt='capitalize'>
              {t('slack.general')}
            </Typography>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <XStack gap='$12'>
                {generalChannels.map(channel => (
                  <ChannelCard
                    key={channel.id}
                    channelName={channel.name}
                    memberCount={channel.members}
                    iconColor={channel.color}
                    onPress={() => handleChannelPress(channel.id)}
                  />
                ))}
              </XStack>
            </ScrollView>
          </YStack>

          {/* DMT Section */}
          <YStack gap='$16'>
            <Typography size='$14' medium col='#808080' tt='uppercase'>
              {t('slack.dmt')}
            </Typography>
            <YStack gap='$8'>
              {dmtChannels.map(channel => (
                <ChannelItem
                  key={channel.id}
                  channelName={channel.name}
                  memberCount={channel.members}
                  iconColor={channel.color}
                  isAdmin={channel.isAdmin}
                  unreadCount={channel.unreadCount}
                  onPress={() => handleChannelPress(channel.id)}
                />
              ))}
            </YStack>
          </YStack>
        </YStack>
      </ScrollView>
    </YStack>
  );
};

export default SlackChannels;

