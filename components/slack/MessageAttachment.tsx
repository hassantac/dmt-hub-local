import { PDFIconSvg } from 'assets/icons';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable } from 'react-native';
import { XStack, YStack } from 'tamagui';
import Typography from 'ui/typography';

export type AttachmentType = 'image' | 'file';

export interface IMessageAttachmentProps {
  type: AttachmentType;
  uri?: string;
  fileName?: string;
  fileSize?: string;
  onPress?: VoidFunction;
}

const MessageAttachment: FC<IMessageAttachmentProps> = ({
  type,
  uri,
  fileName,
  fileSize,
  onPress,
}) => {
  const [t] = useTranslation();

  if (type === 'image' && uri) {
    return (
      <Pressable onPress={onPress}>
        <YStack
          w='$293'
          h='$115'
          br='$8'
          overflow='hidden'
          borderWidth={1}
          borderColor='#F6F6F6'
        >
          <Image
            source={{ uri }}
            style={{ width: '100%', height: '100%' }}
            resizeMode='cover'
          />
        </YStack>
      </Pressable>
    );
  }

  if (type === 'file') {
    return (
      <Pressable onPress={onPress}>
        <XStack
          w='$293'
          h='$71'
          br='$8'
          bg='#FFFFFF'
          borderWidth={1}
          borderColor='#F6F6F6'
          ai='center'
          gap='$8'
          px='$8'
        >
          {/* File Icon */}
          <YStack
            w='$57'
            h='$59'
            bg='#FEF3F3'
            br='$4'
            ai='center'
            jc='center'
          >
            <PDFIconSvg color='#F56363' />
          </YStack>

          {/* File Info */}
          <YStack gap='$5' f={1}>
            <Typography size='$14' medium col='#000' numberOfLines={1} tt='capitalize'>
              {fileName || t('slack.fileName')}
            </Typography>
            <Typography size='$14' col='#9A9A9A' numberOfLines={1} tt='capitalize'>
              {fileSize || '0 MB'}
            </Typography>
          </YStack>
        </XStack>
      </Pressable>
    );
  }

  return null;
};

export default MessageAttachment;

