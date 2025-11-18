import { FC } from 'react';
import { Circle, XStack, YStack, YStackProps } from 'tamagui';
import Typography, { TypographyText } from 'ui/typography';

type IPropsType = {
  ContainerProps?: YStackProps;
};

const DefaultInboxCard: FC<IPropsType> = ({ ContainerProps = {} }) => {
  return (
    <YStack
      w='$295'
      bg='#FFF1EA'
      borderRadius='$3'
      p='$14'
      minHeight='$63'
      jc='space-between'
      {...ContainerProps}
    >
      <XStack f={1} ai='center' gap='$8'>
        <Circle size='$36' bg='#D900D0' ai='center' jc='center'>
          <Typography size='$13' semiBold col='white'>
            MA
          </Typography>
        </Circle>
        <YStack f={1}>
          <XStack f={1} mb='$4' ai='center' jc='space-between' gap='$10'>
            <TypographyText fontSize='$14' semiBold numberOfLines={1} f={1}>
              Mohammed Ahmed
            </TypographyText>
            <Typography size='$10' medium col='#7F7F7F'>
              12 May 2024
            </Typography>
          </XStack>
          <TypographyText fontSize='$12' numberOfLines={2} f={1}>
            Lorem Ipsum is simply dummy.
          </TypographyText>
        </YStack>
      </XStack>
    </YStack>
  );
};

export default DefaultInboxCard;
