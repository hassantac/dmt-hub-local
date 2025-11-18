import {
  AccordianIconSVG,
  BioMetricProfileIconSVG,
  ChangePINProfileIconSVG,
  EmailProfileIconSVG,
  EmiratesIDIconSVG,
  LanguageIconSvg,
  LogOutProfileIconSVG,
  OptionsIconSvg,
  PhoneProfileIconSVG,
} from 'assets/icons';
import { ProfileAccordian } from 'components/profile/ProfileAccordian';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useGlobalState from 'states/global.state';
import { XStack, YStack } from 'tamagui';
import AvatarImage from 'ui/general/AvatarImage';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography from 'ui/typography';
import {
  isBioMetricEnabledForLoggedInUser,
  isBiometricPinEnabledForLoggedInUser,
  removeBiometricEnabled,
  removeBiometricPin,
  setupBiometricForNextSession,
} from 'utils/biometric.utils';
import {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {
  AnimatedScrollView,
  AnimatedXStack,
  AnimatedYStack,
} from 'components/AnimatedUIElements';
import Switch from 'ui/forms/Switch';
import { useRef, useState, useEffect } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { logoutUser } from 'utils/axiosInterceptor.utils';
import { useTranslation } from 'react-i18next';
import i18n from 'utils/i18n';
import BottomSheet from '@gorhom/bottom-sheet';
import LanguageSwitchSheet from 'ui/sheets/LanguageSwitchSheet';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

const Profile = () => {
  const { user } = useGlobalState();
  const { top } = useSafeAreaInsets();
  const scrollY = useSharedValue(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      setIsLoading(false);
    }
  }, [user]);

  const bottomSheetRef = useRef<BottomSheet>(null);

  const [enablePin, setEnablePin] = useState(false);
  const [enableBiometric, setEnableBiometric] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const handleScroll = useAnimatedScrollHandler(event => {
    'worklet';
    scrollY.value = event?.contentOffset?.y || 0;
  });

  const animatedTopContainerStyle = useAnimatedStyle(() => {
    const newMt = withSpring(Math.max(10, 50 - scrollY.value / 2), {
      damping: 20,
      stiffness: 90,
      mass: 0.5,
    });
    return {
      marginTop: newMt,
    };
  });

  const animatedHeaderStyle = useAnimatedStyle(() => {
    const height = withSpring(Math.max(44, 64 - scrollY.value / 4), {
      damping: 20,
      stiffness: 90,
      mass: 0.5,
    });
    return {
      height: height,
    };
  });

  useFocusEffect(() => {
    (async () => {
      const response = await isBioMetricEnabledForLoggedInUser();
      if (response) {
        setEnableBiometric(true);
      } else {
        setEnableBiometric(false);
      }
    })();
  });

  useFocusEffect(() => {
    (async () => {
      const pinEnabled = await isBiometricPinEnabledForLoggedInUser();
      setEnablePin(pinEnabled);
    })();
  });
  const [t] = useTranslation();
  return (
    <YStack f={1} pt={top} bg='#00a2a0'>
      <AnimatedXStack w='100%' style={animatedHeaderStyle}>
        <PrimaryHeader
          hasBackBtn
          h='100%'
          title={t('profile.profile')}
          hasRightBtn={false}
          bgColor='#00a2a0'
          textColor='#fff'
          rightBtnIcon={OptionsIconSvg}
        />
      </AnimatedXStack>

      <YStack
        f={1}
        gap='$16'
        ai='center'
        backgroundColor='$primary'
        pos='relative'
        pt='$20'
      >
        <AnimatedYStack
          f={1}
          borderTopRightRadius={40}
          borderTopLeftRadius={40}
          p='$16'
          w='100%'
          backgroundColor='#fff'
          style={animatedTopContainerStyle}
        >
          {isLoading ? (
            <>
              <YStack ai='center' mb='$60'>
                <YStack
                  borderRadius={50}
                  backgroundColor='white'
                  pos='absolute'
                  top='$-60'
                  jc='center'
                >
                  <CustomSkeleton height={100} width={100} borderRadius={50} />
                </YStack>
              </YStack>

              <YStack px='$16' pt='$16'>
                <CustomSkeleton height={220} width='100%' borderRadius={12} />
                <CustomSkeleton height={55} width='100%' borderRadius={12} />
                <CustomSkeleton height={55} width='100%' borderRadius={12} />
                <CustomSkeleton height={55} width='100%' borderRadius={12} />
                <CustomSkeleton height={55} width='100%' borderRadius={12} />
                <CustomSkeleton height={55} width='100%' borderRadius={12} />
              </YStack>
            </>
          ) : (
            <>
              <YStack ai='center'>
                <AvatarImage
                  size='$100'
                  docId={user?.profileImage?.externalDocumentId}
                  pos='absolute'
                  top='$-60'
                />
                <YStack ai='center' pt='$50'>
                  <Typography size='$16' medium mb='$6'>
                    {user?.nameEn}
                  </Typography>
                  <Typography size='$14' color='#858585'>
                    {user?.title}
                  </Typography>
                </YStack>
              </YStack>
              <AnimatedScrollView
                contentContainerStyle={{
                  flexGrow: 1,
                  paddingBottom: 100,
                }}
                showsVerticalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                bounces={false}
                overScrollMode='never'
                removeClippedSubviews={true}
              >
                <YStack
                  mt='$24'
                  mb='$14'
                  px='$16'
                  py='$26'
                  gap='$24'
                  br='$3'
                  bw='$1'
                  boc='#e8e8e8'
                >
                  <XStack gap='$8' ai='center'>
                    <EmiratesIDIconSVG />
                    <YStack gap='$4'>
                      <Typography size='$14' color='#797979'>
                        {t('profile.emiratesID')}
                      </Typography>
                      <Typography size='$15' medium>
                        {user?.emiratesId ?? ''}
                      </Typography>
                    </YStack>
                  </XStack>
                  <XStack gap='$8' ai='center'>
                    <EmailProfileIconSVG />
                    <YStack gap='$4'>
                      <Typography size='$14' color='#797979'>
                        {t('common.email')}
                      </Typography>
                      <Typography
                        size='$13'
                        $lgMobiles={{ fontSize: '$15' }}
                        medium
                      >
                        {user?.email}
                      </Typography>
                    </YStack>
                  </XStack>
                  <XStack jc='space-between'>
                    <XStack f={1} gap='$8' ai='center'>
                      <PhoneProfileIconSVG />
                      <YStack gap='$4'>
                        <Typography size='$14' color='#797979'>
                          {t('profile.extention')}
                        </Typography>
                        <Typography
                          size='$13'
                          $lgMobiles={{ fontSize: '$15' }}
                          medium
                        >
                          {user?.extension}
                        </Typography>
                      </YStack>
                    </XStack>
                    <XStack f={1} gap='$8' ai='center'>
                      <EmiratesIDIconSVG />
                      <YStack gap='$4'>
                        <Typography size='$14' color='#797979'>
                          {t('profile.employeeId')}
                        </Typography>
                        <Typography
                          size='$13'
                          $lgMobiles={{ fontSize: '$15' }}
                          medium
                        >
                          {user?.employeeId}
                        </Typography>
                      </YStack>
                    </XStack>
                  </XStack>
                </YStack>
                <YStack>
                  <ProfileAccordian />
                </YStack>
                <Typography pt='$24' pb='$16' size='$15' medium color='#868686'>
                  {t('profile.setting')}
                </Typography>
                <YStack gap='$14'>
                  <XStack
                    ai='center'
                    jc='space-between'
                    px='$16'
                    py='$14'
                    borderRadius={12}
                    bw='$1'
                    boc='#e8e8e8'
                    onPress={() => {
                      bottomSheetRef.current?.expand();
                    }}
                  >
                    <XStack ai='center' gap='$12'>
                      <LanguageIconSvg />
                      <Typography
                        size='$13'
                        $lgMobiles={{ fontSize: '$16' }}
                        medium
                      >
                        {t('profile.language')}
                      </Typography>
                    </XStack>
                    <XStack ai='center' gap='$12'>
                      <Typography
                        size='$13'
                        $lgMobiles={{ fontSize: '$14' }}
                        medium
                      >
                        {i18n.language === 'ar' ? 'العربية' : 'English'}
                      </Typography>
                      <AccordianIconSVG />
                    </XStack>
                  </XStack>
                  <XStack
                    ai='center'
                    jc='space-between'
                    px='$16'
                    py='$14'
                    borderRadius={12}
                    bw='$1'
                    boc='#e8e8e8'
                    onPress={async () => {
                      if (enablePin) {
                        await removeBiometricPin();
                        setEnablePin(false);
                      } else {
                        router.navigate('/private/profile/pinSetup');
                      }
                    }}
                  >
                    <XStack ai='center' gap='$12'>
                      <ChangePINProfileIconSVG />
                      <Typography
                        size='$13'
                        $lgMobiles={{ fontSize: '$16' }}
                        medium
                      >
                        {t('profile.enablePinLogin')}
                      </Typography>
                    </XStack>
                    <XStack w='$50'>
                      <Switch
                        size='$30'
                        $lgMobiles={{ size: '$40' }}
                        checked={enablePin}
                        onCheckedChange={async () => {
                          if (enablePin) {
                            await removeBiometricPin();
                            setEnablePin(false);
                          } else {
                            router.navigate('/private/profile/pinSetup');
                          }
                        }}
                      />
                    </XStack>
                  </XStack>

                  <XStack
                    ai='center'
                    jc='space-between'
                    px='$16'
                    py='$14'
                    borderRadius={12}
                    bw='$1'
                    boc='#e8e8e8'
                    onPress={async () => {
                      if (enableBiometric) {
                        await removeBiometricEnabled();
                        setEnableBiometric(false);
                      } else {
                        setupBiometricForNextSession(() => {
                          setEnableBiometric(true);
                        });
                      }
                    }}
                  >
                    <XStack ai='center' gap='$10' $lgMobiles={{ gap: '$12' }}>
                      <BioMetricProfileIconSVG />
                      <Typography
                        size='$13'
                        $lgMobiles={{ fontSize: '$16' }}
                        medium
                      >
                        {t('profile.EnableBiometric')}
                      </Typography>
                    </XStack>
                    <XStack w='$50'>
                      <Switch
                        size='$30'
                        $lgMobiles={{ size: '$40' }}
                        checked={enableBiometric}
                        onCheckedChange={async () => {
                          if (enableBiometric) {
                            await removeBiometricEnabled();
                            setEnableBiometric(false);
                          } else {
                            setupBiometricForNextSession(() => {
                              setEnableBiometric(true);
                            });
                          }
                        }}
                      />
                    </XStack>
                  </XStack>

                  <XStack
                    ai='center'
                    jc='space-between'
                    px='$16'
                    py='$14'
                    borderRadius={12}
                    bw='$1'
                    boc='#e8e8e8'
                    disabled={logoutLoading}
                    onPress={async () => {
                      setLogoutLoading(true);
                      await logoutUser();
                      setLogoutLoading(false);
                    }}
                  >
                    <XStack ai='center' gap='$12'>
                      <LogOutProfileIconSVG />
                      <Typography size='$16' color='#E52323' medium>
                        {t('profile.logOut')}
                      </Typography>
                    </XStack>
                    {logoutLoading ? <DefaultSpinner /> : <AccordianIconSVG />}
                  </XStack>
                </YStack>
              </AnimatedScrollView>
            </>
          )}
        </AnimatedYStack>
        <LanguageSwitchSheet bottomSheetRef={bottomSheetRef} />
      </YStack>
    </YStack>
  );
};

export default Profile;
