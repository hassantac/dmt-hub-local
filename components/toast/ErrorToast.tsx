import { NotificationIconSvg } from 'assets/icons';
import { FC } from 'react';
import { ToastProps } from 'react-native-toast-notifications/lib/typescript/toast';
import { XStack } from 'tamagui';
import Typography from 'ui/typography';

const ErrorToast: FC<ToastProps> = ({ message }) => {
  return (
    <XStack pb='$8' px='$28'>
      <XStack
        bw='$1'
        boc='$gray/200'
        br='$13'
        w='100%'
        bg='white'
        py='$10'
        px='$12'
      >
        <XStack f={1} ai='center'>
          <NotificationIconSvg color='red' />
          <Typography f={1} marginStart='$7' col='red'>
            {message}
          </Typography>
        </XStack>
      </XStack>
    </XStack>
  );
};

export default ErrorToast;
