import { AttachmentIconSvg, SendIconSvg } from 'assets/icons';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { TextInput } from 'react-native';
import { Circle, XStack, YStack } from 'tamagui';
import IconButton from 'ui/general/IconButton';

export interface IMessageInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: VoidFunction;
  onAttachment?: VoidFunction;
  placeholder?: string;
}

const MessageInput: FC<IMessageInputProps> = ({
  value,
  onChangeText,
  onSend,
  onAttachment,
  placeholder,
}) => {
  const [t] = useTranslation();

  return (
    <XStack px='$16' pb='$16' pt='$16' bg='#FFFFFF' gap='$8' ai='center'>
      {/* Input Container */}
      <XStack
        f={1}
        h='$52'
        bg='#F7F7F7'
        br='$8'
        px='$16'
        ai='center'
        gap='$12'
      >
        {/* Text Input */}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder || t('slack.messageHere')}
          placeholderTextColor='#8F8F8F'
          style={{
            flex: 1,
            fontSize: 14,
            color: '#000',
            fontFamily: 'Inter-Regular',
          }}
        />

        {/* Attachment Icon */}
        {onAttachment && (
          <IconButton
            icon={AttachmentIconSvg}
            onPress={onAttachment}
            size='small'
            bg='transparent'
          />
        )}
      </XStack>

      {/* Send Button */}
      <Circle
        size='$52'
        bg='$primary'
        ai='center'
        jc='center'
        onPress={onSend}
      >
        <SendIconSvg />
      </Circle>
    </XStack>
  );
};

export default MessageInput;

