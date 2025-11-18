import { FC } from 'react';
import { XStack } from 'tamagui';
import { TouchableOpacity } from 'react-native';
import Typography from 'ui/typography';

interface ISingleTabProps {
  selected?: boolean;
  label: string;
  onPress?: () => void;
}

const SingleTabItem: FC<ISingleTabProps> = ({
  selected = false,
  label,
  onPress,
}) => {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <XStack px='$6'>
        <XStack
          ai='center'
          bbw={selected ? '$4' : '$1'}
          bbc={selected ? '#00A2A0' : 'white'}
          py='$10'
        >
          <XStack px='$5'>
            <Typography
              {...(selected && { medium: true })}
              size='$14'
              col={selected ? '#00A2A0' : '#636363'}
              ai={'center'}
              jc={'center'}
            >
              {label}
            </Typography>
          </XStack>
        </XStack>
      </XStack>
    </TouchableOpacity>
  );
};

export default SingleTabItem;
