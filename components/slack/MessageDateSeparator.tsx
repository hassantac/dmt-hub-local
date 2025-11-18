import { FC } from 'react';
import { YStack } from 'tamagui';
import Typography from 'ui/typography';

export interface IMessageDateSeparatorProps {
  date: string;
}

const MessageDateSeparator: FC<IMessageDateSeparatorProps> = ({ date }) => {
  return (
    <YStack w='100%' ai='flex-start'>
      <Typography size='$14' medium col='#000' tt='capitalize'>
        {date}
      </Typography>
    </YStack>
  );
};

export default MessageDateSeparator;

