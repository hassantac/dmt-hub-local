import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, XStack, YStack, YStackProps } from 'tamagui';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';
import * as Linking from 'expo-linking';
import { ScrollView } from 'react-native-gesture-handler';
import {
  OfficeOutlookIconSvg,
  OfficePowerBiIconSvg,
  OfficeTeamIconSvg,
} from 'assets/icons';
import { Platform } from 'react-native';

type IPropsType = {
  ContainerProps?: YStackProps;
};

const OfficeWidget: FC<IPropsType> = ({ ContainerProps = {} }) => {
  const [t] = useTranslation();

  const openOutlook = () => {
    Linking.openURL('ms-outlook://').catch(() => {
      Linking.openURL('https://outlook.office.com/');
    });
  };

  const openTeams = () => {
    Linking.openURL('msteams://').catch(() => {
      Linking.openURL('https://teams.microsoft.com/');
    });
  };

  const openPowerBI = () => {
    Linking.openURL('msauth.com.microsoft.powerbi://').catch(() => {
      Linking.openURL('powerbi://').catch(() => {
        Linking.openURL(
          'https://app.powerbi.com/Redirect?action=OpenApp'
        ).catch(() => {
          Linking.openURL('https://app.powerbi.com/');
        });
      });
    });
  };

  const openSmartMakani = async () => {
    const androidPackage = 'com.smartmakani.dmt';
    const iosAppId = '1506588280';

    if (Platform.OS === 'android') {
      const androidUrls = [
        `${androidPackage}://`,
        `market://details?id=${androidPackage}`,
        `https://play.google.com/store/apps/details?id=${androidPackage}`,
        `https://smartmakani.dmt.gov.ae/`,
      ];

      for (const url of androidUrls) {
        try {
          const canOpen = await Linking.canOpenURL(url);
          if (canOpen) {
            await Linking.openURL(url);
            return;
          }
        } catch (error) {
          console.log(`Could not open ${url}`, error);
        }
      }
    } else if (Platform.OS === 'ios') {
      const iosUrls = [
        `https://apps.apple.com/app/id${iosAppId}`,
        `itms-apps://apps.apple.com/app/id${iosAppId}`,
        `itms://apps.apple.com/app/id${iosAppId}`,
        `https://smartmakani.dmt.gov.ae/`,
      ];

      for (const url of iosUrls) {
        try {
          const canOpen = await Linking.canOpenURL(url);
          if (canOpen) {
            await Linking.openURL(url);
            return;
          }
        } catch (error) {
          console.log(`Could not open ${url}`, error);
        }
      }
    }
  };

  return (
    <YStack {...ContainerProps}>
      <YStack ai={'flex-start'} px='$16'>
        <Typography size='$18' semiBold mb='$16'>
          {t('home.officeApps')}
        </Typography>
      </YStack>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <XStack ai='center' jc='center' gap='$9'>
          <YStack
            w='$100'
            h='$100'
            pos='relative'
            br='$2'
            marginStart='$16'
            onPress={openOutlook}
          >
            <XStack pos='absolute' top='$0' b='$0' l='$0' r='$0' br='$2'>
              <Image
                br='$2'
                source={require('assets/images/email-wid.png')}
                w='100%'
                h='100%'
                scaleX={i18n.language === 'ar' ? -1 : 1}
              />
            </XStack>

            <YStack h='100%' w='100%' px='$14' py='$14' ai={'flex-start'}>
              <OfficeOutlookIconSvg />
              <Typography
                $lgMobiles={{
                  fontSize: '$14',
                }}
                size='$12'
                semiBold
                pt='$12'
                col='#FFFFFF'
              >
                {t('home.emails')}
              </Typography>
            </YStack>
          </YStack>
          <YStack w='$100' h='$100' pos='relative' br='$2' onPress={openTeams}>
            <XStack pos='absolute' top='$0' b='$0' l='$0' r='$0' br='$2'>
              <Image
                br='$2'
                source={require('assets/images/Team-wid.png')}
                w='100%'
                h='100%'
                scaleX={i18n.language === 'ar' ? -1 : 1}
              />
            </XStack>

            <YStack h='100%' w='100%' px='$14' py='$14' ai={'flex-start'}>
              <OfficeTeamIconSvg />
              <Typography
                $lgMobiles={{
                  fontSize: '$14',
                }}
                size='$12'
                semiBold
                pt='$12'
                col='#FFFFFF'
              >
                {t('home.team')}
              </Typography>
            </YStack>
          </YStack>
          <YStack
            w='$100'
            h='$100'
            pos='relative'
            br='$2'
            onPress={openPowerBI}
          >
            <XStack pos='absolute' top='$0' b='$0' l='$0' r='$0' br='$2'>
              <Image
                br='$2'
                source={require('assets/images/power-wid.png')}
                w='100%'
                h='100%'
                scaleX={i18n.language === 'ar' ? -1 : 1}
              />
            </XStack>

            <YStack h='100%' w='100%' px='$14' py='$14' ai={'flex-start'}>
              <OfficePowerBiIconSvg />
              <Typography
                $lgMobiles={{
                  fontSize: '$14',
                }}
                size='$12'
                semiBold
                pt='$12'
                col='#FFFFFF'
              >
                {t('home.powerBI')}
              </Typography>
            </YStack>
          </YStack>
          <YStack
            w='$100'
            h='$100'
            pos='relative'
            br='$2'
            onPress={openSmartMakani}
          >
            <XStack pos='absolute' top='$0' b='$0' l='$0' r='$0' br='$2'>
              <Image
                br='$2'
                source={require('assets/images/smart-makani.png')}
                w='100%'
                h='100%'
                scaleX={i18n.language === 'ar' ? -1 : 1}
              />
            </XStack>

            <YStack h='100%' w='100%' px='$14' py='$14' ai={'flex-start'}>
              <Image
                h='$36'
                w='$36'
                source={require('assets/images/smart-makani-img.png')}
              />
              <Typography
                $lgMobiles={{
                  fontSize: '$14',
                }}
                size='$12'
                semiBold
                pt='$12'
                col='#FFFFFF'
              >
                {t('home.smartMakani')}
              </Typography>
            </YStack>
          </YStack>
        </XStack>
      </ScrollView>
    </YStack>
  );
};

export default OfficeWidget;
