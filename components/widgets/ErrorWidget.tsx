import { WidgetErrorIcon } from 'assets/icons';
import { FC } from 'react';
import { Image, XStack, YStack, YStackProps } from 'tamagui';
import Button from 'ui/button';
import Typography from 'ui/typography';
import { useTranslation } from 'react-i18next';
import i18n from 'utils/i18n';

type IPropsType = {
  ContainerProps?: YStackProps;
  onReconnect?: VoidFunction;
  isLoading?: boolean;
  title: string;
};

const ErrorWidget: FC<IPropsType> = ({
  ContainerProps = {},
  onReconnect = () => {},
  isLoading = false,
  title = '',
}) => {
  const [t] = useTranslation();
  return (
    <YStack {...ContainerProps}>
      <YStack
        f={1}
        minHeight='$165'
        bw='$1'
        boc='#FFC1B8'
        bg='#FFE9E6'
        pos='relative'
        br='$4'
      >
        <XStack pos='absolute' top='$0' b='$0' l='$0' r='$0' br='$4'>
          <Image
            br='$4'
            source={require('assets/images/error-widget-bg.png')}
            w='100%'
            h='100%'
            scaleX={i18n.language === 'ar' ? -1 : 1}
          />
        </XStack>
        <YStack h='100%' w='100%' px='$19' py='$20'>
          <XStack ai='center' gap='$14' mb='$14'>
            <WidgetErrorIcon />
            <YStack ai={'flex-start'} f={1}>
              <Typography mb='$4' size='$16' semiBold color='#101010'>
                {title}
              </Typography>
              <Typography size='$14' col='#575757'>
                {t('common.errorWidgetDescription')}
              </Typography>
            </YStack>
          </XStack>
          <XStack ai='center' gap='$8'>
            <Button
              w='$130'
              bg='#FC3E24'
              size='medium'
              marginStart='$43'
              labelProps={{ semiBold: true, color: '#fff' }}
              onPress={onReconnect}
              isLoading={isLoading}
            >
              {t('common.errorWidgetBtn')}
            </Button>
          </XStack>
        </YStack>
      </YStack>
    </YStack>
  );
};

export default ErrorWidget;
