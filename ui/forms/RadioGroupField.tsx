import { FC } from 'react';
import { Circle, XStack, YStack, YStackProps } from 'tamagui';
import Typography, { TypographyProps } from 'ui/typography';

interface IPropsType {
  label?: string;
  LabelProps?: TypographyProps;
  isRequired?: boolean;
  ContainerProps?: YStackProps;
  options?: {
    label: string;
    value: string;
  }[];
  value: string;
  onPressOption?: (val: string) => void;
}

const RadioGroupField: FC<IPropsType> = ({
  label,
  isRequired = false,
  ContainerProps = {},
  LabelProps = {},
  options = [],
  value = '',
  onPressOption = () => {},
}) => {
  return (
    <YStack width='100%' {...ContainerProps}>
      {label && (
        <XStack ai='flex-start'>
          <Typography size='$16' medium mb='$8' {...LabelProps}>
            {label}
          </Typography>
          {isRequired && <Circle h='$4' w='$4' bg='red' ml='$2' />}
        </XStack>
      )}
      <XStack ai='center' flexWrap='wrap' gap='$8'>
        {options.map(val => (
          <XStack
            key={val.value}
            gap='$6'
            ai='center'
            onPress={() => onPressOption(val.value)}
          >
            <Circle
              size='$16'
              bw='$1'
              boc={val.value === value ? '$primary' : '$gray/200'}
              display='flex'
              ai='center'
              jc='center'
            >
              {val.value === value && <Circle size='$10' bg='$primary' />}
            </Circle>
            <Typography size='$12'>{val.label}</Typography>
          </XStack>
        ))}
      </XStack>
    </YStack>
  );
};

export default RadioGroupField;
