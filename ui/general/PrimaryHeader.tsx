import { useRouter } from 'expo-router';
import { FC, ReactNode } from 'react';
import { XStack, XStackProps } from 'tamagui';
import Typography from 'ui/typography';
import IconButton from './IconButton';
import { BackIconSvg } from 'assets/icons';

const PrimaryHeader: FC<
  XStackProps & {
    title?: string;
    bgColor?: string;
    textColor?: string;
    hasBackBtn?: boolean;
    roundedBackBtn?: boolean;
    backIcon?: () => JSX.Element;
    onPressBack?: VoidFunction;
    hasRightBtn?: boolean;
    rightBtnIcon?: () => JSX.Element;
    onPressRightBtn?: VoidFunction;
    hasRightAction?: boolean;
    rightAction?: ReactNode;
  }
> = props => {
  const {
    onPressBack,
    roundedBackBtn = false,
    hasBackBtn = true,
    bgColor = '#fff',
    textColor = '#000',
    hasRightAction = false,
    rightAction,
    onPressRightBtn = () => {},
  } = props;

  const { back } = useRouter();
  return (
    <XStack
      ai='center'
      jc='center'
      h='$64'
      pt='$16'
      pb='$8'
      px='$16'
      w='100%'
      backgroundColor={bgColor}
      {...props}
    >
      {hasBackBtn && (
        <IconButton
          icon={!!props.backIcon ? props.backIcon : BackIconSvg}
          pos='absolute'
          left={16}
          top={props.pt || props.paddingTop || props.paddingVertical}
          rounded={roundedBackBtn}
          onPress={() => {
            if (!!onPressBack) {
              onPressBack();
            } else {
              back();
            }
          }}
        />
      )}
      {props.title && (
        <Typography
          size='$16'
          $lgMobiles={{ fontSize: '$18' }}
          medium
          color={textColor}
        >
          {props.title ?? ''}
        </Typography>
      )}
      {props.hasRightBtn && !!props.rightBtnIcon ? (
        <IconButton
          onPress={onPressRightBtn}
          icon={props.rightBtnIcon}
          pos='absolute'
          right={16}
          top={props.pt || props.paddingTop || props.paddingVertical}
        />
      ) : null}
      {hasRightAction && !!rightAction ? (
        <XStack
          ai='center'
          pos='absolute'
          right={16}
          top={props.pt || props.paddingTop || props.paddingVertical}
        >
          {rightAction}
        </XStack>
      ) : null}
    </XStack>
  );
};

export default PrimaryHeader;
