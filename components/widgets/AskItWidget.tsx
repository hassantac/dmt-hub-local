import { useMutation } from '@tanstack/react-query';
import { HomeAskItIcon } from 'assets/icons';
import axios from 'axios';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking } from 'react-native';
import { Image, XStack, YStack, YStackProps } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import Button from 'ui/button';
// import AskItSheet from 'ui/sheets/AskItSheet';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';

type IPropsType = {
  ContainerProps?: YStackProps;
};

const dialNumber = '80048275';

const AskItWidget: FC<IPropsType> = ({ ContainerProps = {} }) => {
  const [t] = useTranslation();

  const { mutate: fetchLink, isPending } = useMutation({
    mutationKey: ['askit/fetchLink'],
    mutationFn: () => axios.get(`/v1/askit/fetchLink`),
    onSuccess: async (res: AxiosApiResponse<string>) => {
      if (!!res.data.result) {
        Linking.openURL(res?.data?.result);
      }
    },
  });

  return (
    <YStack {...ContainerProps}>
      <YStack f={1} h='$195' pos='relative' br='$4'>
        <XStack pos='absolute' top='$0' b='$0' l='$0' r='$0' br='$4'>
          <Image
            br='$4'
            source={require('assets/images/ask-it.png')}
            w='100%'
            h='100%'
            scaleX={i18n.language === 'ar' ? -1 : 1}
          />
        </XStack>
        <YStack h='100%' w='100%' px='$19' jc='center'>
          <XStack ai='center' gap='$12' mb='$12'>
            <YStack alignSelf='flex-start' h='$50' w='$50'>
              <HomeAskItIcon />
            </YStack>
            <YStack ai={'flex-start'}>
              <Typography mb='$8' size='$16' color='white'>
                {t('home.askIT')}
              </Typography>
              <Typography
                style={{
                  fontSize: 32,
                  lineHeight: 32,
                }}
                semiBold
                color='white'
              >
                {dialNumber}
              </Typography>
            </YStack>
          </XStack>
          <Button
            labelProps={{
              fontSize: '$14',
            }}
            backgroundColor={'#3C3C3C'}
            w='$139'
            size='medium'
            marginStart='$61'
            isLoading={isPending}
            onPress={() => fetchLink()}
          >
            {t('home.newRequest')}
          </Button>
        </YStack>
      </YStack>
      {/* <AskItSheet bottomSheetRef={bottomSheetRef} /> */}
    </YStack>
  );
};

export default AskItWidget;
