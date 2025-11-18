import { AdminIconSvg } from 'assets/icons';
import { FC, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Image } from 'react-native';
import { Circle, XStack, YStack } from 'tamagui';
import Typography from 'ui/typography';

export interface IMessageBubbleProps {
  avatar?: string;
  username: string;
  time: string;
  isAdmin?: boolean;
  message?: string | ReactNode;
  replyCount?: number;
  replyDate?: string;
  children?: ReactNode;
}

const MessageBubble: FC<IMessageBubbleProps> = ({
  avatar,
  username,
  time,
  isAdmin = false,
  message,
  replyCount,
  replyDate,
  children,
}) => {
  const [t] = useTranslation();

  return (
    <YStack w='100%' gap='$6'>
      <XStack gap='$12' w='100%' ai='flex-start'>
        {/* Avatar */}
        <Circle size='$40' overflow='hidden'>
          {avatar ? (
            <Image
              source={{ uri: avatar }}
              style={{ width: 40, height: 40 }}
              resizeMode='cover'
            />
          ) : (
            <YStack
              bg='#CCCCCC'
              f={1}
              ai='center'
              jc='center'
            />
          )}
        </Circle>

        {/* Message Content */}
        <YStack f={1} gap='$6'>
          {/* Header: Username, Time, Admin Badge */}
          <XStack gap='$4' ai='center' flexWrap='wrap'>
            <Typography size='$14' medium col='#000' tt='capitalize'>
              {username}
            </Typography>
            <Typography size='$12' col='#626262' tt='capitalize'>
              {time}
            </Typography>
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

          {/* Message Text */}
          {message && (
            <YStack>
              {typeof message === 'string' ? (
                <Typography size='$14' col='#000' lineHeight='$18'>
                  {message}
                </Typography>
              ) : (
                message
              )}
            </YStack>
          )}

          {/* Children (for attachments, etc) */}
          {children}
        </YStack>
      </XStack>

      {/* Reply Info */}
      {replyCount && replyCount > 0 && (
        <XStack gap='$6' ai='center' pl='$52'>
          <XStack gap='$6' ai='center'>
            <Circle size='$22' bg='$primary'>
              <Typography size='$12' medium col='#fff'>
                {replyCount}
              </Typography>
            </Circle>
            <Typography size='$12' medium col='$primary'>
              {replyCount === 1 ? t('slack.reply') : t('slack.replies')}
            </Typography>
          </XStack>
          {replyDate && (
            <Typography size='$12' col='#808080' tt='capitalize'>
              {replyDate}
            </Typography>
          )}
        </XStack>
      )}
    </YStack>
  );
};

export default MessageBubble;

