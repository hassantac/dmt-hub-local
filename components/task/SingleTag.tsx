import { FC } from "react";
import { XStack } from "tamagui";
import Typography from "ui/typography";

interface ISingleTagProps {
  value: string;
  label: string;
  selected?: boolean;
  onPress: (value: string) => void;
}

const SingleTag: FC<ISingleTagProps> = ({
  label,
  value,
  selected = false,
  onPress = () => null,
}) => {
  return (
    <XStack
      br="$12"
      onPress={() => onPress(value)}
      bg={selected ? "$primary" : "#F8F8F8"}
      px="$14"
      py="$8"
    >
      <Typography
        {...(selected && { medium: true })}
        size="$14"
        col={selected ? "#fff" : "black"}
      >
        {label}
      </Typography>
    </XStack>
  );
};

export default SingleTag;
