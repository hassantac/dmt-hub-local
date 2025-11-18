import { EnvelopIconSvg, HomeAskHrIconSvg } from 'assets/icons';
import { FC, useRef } from 'react';
import BottomSheet from '@gorhom/bottom-sheet';
import { Image, XStack, YStack, YStackProps } from 'tamagui';
import Button from 'ui/button';
import Typography from 'ui/typography';
import * as Linking from 'expo-linking';
import i18n from 'utils/i18n';
import { useTranslation } from 'react-i18next';
import AskHRSheet from 'ui/sheets/AskHrSheet';

type IPropsType = {
  ContainerProps?: YStackProps;
};

const mail = 'askhr@dmt.gov.ae';

const AskHrWidget: FC<IPropsType> = ({ ContainerProps = {} }) => {
  const bottomSheetRef = useRef<BottomSheet>(null);
  const [t] = useTranslation();
  return (
    <YStack {...ContainerProps}>
      <YStack f={1} h='$195' pos='relative' br='$4'>
        <XStack pos='absolute' top='$0' b='$0' l='$0' r='$0' br='$4'>
          <Image
            br='$4'
            source={require('assets/images/ask-hr-bg.png')}
            w='100%'
            h='100%'
            scaleX={i18n.language === 'ar' ? -1 : 1}
          />
        </XStack>
        <YStack h='100%' w='100%' px='$19' pt='$33'>
          <XStack ai='center' gap='$14' mb='$18'>
            <YStack alignSelf='flex-start' h='$50' w='$50'>
              <HomeAskHrIconSvg />
            </YStack>
            <YStack ai={'flex-start'}>
              <Typography mb='$4' size='$22' semiBold color='white'>
                {t('home.askHr')}
              </Typography>
              <Typography mb='$6' size='$14' col='rgba(255, 255, 255, 0.86)'>
                {t('home.askHRDescription')}
              </Typography>
              <Typography size='$14' col='white'>
                {mail}
              </Typography>
            </YStack>
          </XStack>
          <XStack ai='center' gap='$8'>
            <Button
              w='$121'
              size='medium'
              marginStart='$61'
              onPress={() => bottomSheetRef.current?.expand()}
            >
              {t('home.newRequest')}
            </Button>
            <XStack onPress={() => Linking.openURL(`mailto: ${mail}`)}>
              <EnvelopIconSvg size={36} />
            </XStack>
          </XStack>
        </YStack>
      </YStack>
      <AskHRSheet bottomSheetRef={bottomSheetRef} />
    </YStack>
  );
};

export default AskHrWidget;
