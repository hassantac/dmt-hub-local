import ChannelHeader from 'components/slack/ChannelHeader';
import MessageAttachment from 'components/slack/MessageAttachment';
import MessageBubble from 'components/slack/MessageBubble';
import MessageDateSeparator from 'components/slack/MessageDateSeparator';
import MessageInput from 'components/slack/MessageInput';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography from 'ui/typography';

// Mock data for messages
const mockMessages = [
  {
    id: '1',
    date: '14 Feb 2025',
    messages: [
      {
        id: 'm1',
        avatar: 'https://i.pravatar.cc/150?img=1',
        username: 'Abdalsalam',
        time: '3:08 PM',
        isAdmin: true,
        message: (
          <YStack gap='$4'>
            <Typography size='$14' col='#000' lineHeight='$18'>
              Hey{' '}
              <Typography size='$14' medium col='#0E6BDC' lineHeight='$18'>
                @Designer
              </Typography>
            </Typography>
            <Typography size='$14' col='#000' lineHeight='$18'>
              We've Got A New Client Request. We Need To Design A Landing Page
              For Their New Product Launch. Deadline Is Friday.
            </Typography>
          </YStack>
        ),
        replyCount: 1,
        replyDate: '16 Feb 2025',
      },
      {
        id: 'm2',
        avatar: 'https://i.pravatar.cc/150?img=5',
        username: 'Designer',
        time: '3:08 PM',
        isAdmin: false,
        message:
          'Got It! I'll Start Working On The Mockups Today. Should I Follow The Same Branding As Their Previous Site?',
      },
      {
        id: 'm3',
        avatar: 'https://i.pravatar.cc/150?img=5',
        username: 'Designer',
        time: '3:08 PM',
        isAdmin: false,
        attachmentType: 'image' as const,
        attachmentUri: 'https://picsum.photos/300/120',
      },
      {
        id: 'm4',
        avatar: 'https://i.pravatar.cc/150?img=5',
        username: 'Designer',
        time: '3:08 PM',
        isAdmin: false,
        attachmentType: 'file' as const,
        fileName: 'File Name Here',
        fileSize: '12 MB',
      },
    ],
  },
];

const SlackMessages = () => {
  const { top, bottom } = useSafeAreaInsets();
  const [t] = useTranslation();
  const [messageText, setMessageText] = useState('');

  const handleSend = () => {
    if (messageText.trim()) {
      console.log('Sending message:', messageText);
      // Here you would handle sending the message
      setMessageText('');
    }
  };

  const handleAttachment = () => {
    console.log('Opening attachment picker');
    // Here you would handle attachment selection
  };

  return (
    <YStack f={1} pt={top} bg='white'>
      <PrimaryHeader title={t('slack.messages')} hasBackBtn />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <YStack f={1}>
          {/* Channel Header */}
          <YStack px='$16' pt='$16' pb='$8'>
            <ChannelHeader
              channelName='#daily task'
              memberCount={16}
              iconColor='#FFB84D'
              onSearch={() => console.log('Search pressed')}
            />
          </YStack>

          {/* Messages List */}
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
            showsVerticalScrollIndicator={false}
          >
            {mockMessages.map(dateGroup => (
              <YStack key={dateGroup.id} gap='$16'>
                {/* Date Separator */}
                <MessageDateSeparator date={dateGroup.date} />

                {/* Messages */}
                {dateGroup.messages.map(message => (
                  <MessageBubble
                    key={message.id}
                    avatar={message.avatar}
                    username={message.username}
                    time={message.time}
                    isAdmin={message.isAdmin}
                    message={message.message}
                    replyCount={message.replyCount}
                    replyDate={message.replyDate}
                  >
                    {message.attachmentType === 'image' &&
                      message.attachmentUri && (
                        <MessageAttachment
                          type='image'
                          uri={message.attachmentUri}
                          onPress={() =>
                            console.log('Image pressed:', message.attachmentUri)
                          }
                        />
                      )}
                    {message.attachmentType === 'file' && (
                      <MessageAttachment
                        type='file'
                        fileName={message.fileName}
                        fileSize={message.fileSize}
                        onPress={() =>
                          console.log('File pressed:', message.fileName)
                        }
                      />
                    )}
                  </MessageBubble>
                ))}
              </YStack>
            ))}
          </ScrollView>

          {/* Message Input */}
          <YStack pb={bottom}>
            <MessageInput
              value={messageText}
              onChangeText={setMessageText}
              onSend={handleSend}
              onAttachment={handleAttachment}
            />
          </YStack>
        </YStack>
      </KeyboardAvoidingView>
    </YStack>
  );
};

export default SlackMessages;

