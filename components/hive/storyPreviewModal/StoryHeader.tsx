import { CreateCameraCloseIcon } from 'assets/icons';
import { FC } from 'react';
import { XStack } from 'tamagui';
import Typography from 'ui/typography';

interface IPropsType {
  title?: string;
  onClose: VoidFunction;
}

const StoryHeader: FC<IPropsType> = ({ onClose, title }) => {
  return (
    <XStack
      pos='absolute'
      jc='space-between'
      top='$30'
      zIndex='$5'
      r='$0'
      l='$0'
      px='$16'
      h='$30'
      bg='rgba(0,0,0,0.51)'
    >
      <XStack f={1}>
        <Typography size='$12' col='white'>
          {title}
        </Typography>
      </XStack>
      <XStack w='$30' h='$30' onPress={onClose}>
        <CreateCameraCloseIcon />
      </XStack>
    </XStack>
  );
};

export default StoryHeader;
