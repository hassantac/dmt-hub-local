import Button from 'ui/button';
import Typography from 'ui/typography';
import { OtpInput } from 'react-native-otp-entry';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';
import { useEffect, useState } from 'react';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import { setupPinSession } from 'utils/biometric.utils';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

const PinSetup = () => {
  const { top } = useSafeAreaInsets();

  const [isLoading, setLoading] = useState(false);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState(false);
  const [t] = useTranslation();

  const onSave = async () => {
    if (!otp || otp?.length < 4) {
      setError(true);
      return;
    }

    setLoading(true);
    await setupPinSession(otp, () => {
      router.back();
    });

    setLoading(false);
  };

  useEffect(() => {
    if (otp && otp?.length === 4) {
      onSave();
    }
  }, [otp]);

  return (
    <YStack mt={top} f={1} backgroundColor='white'>
      <PrimaryHeader />
      <KeyboardAwareScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        style={{ flex: 1 }}
      >
        <YStack flex={1} p='$24' jc='space-between'>
          <YStack f={1}>
            <Typography size='$22' semiBold mb='$6'>
              {t('profile.setUpPin')}
            </Typography>
            <Typography size='$14' col='#6C6C6C' mb='$40'>
              {t('profile.setPin')}
            </Typography>
            <OtpInput
              numberOfDigits={4}
              focusColor='#242535'
              secureTextEntry
              onTextChange={text => {
                setOtp(text);
                if (error) {
                  setError(false);
                }
              }}
              theme={{
                containerStyle: {
                  marginBottom: 12,
                },
                pinCodeContainerStyle: {
                  width: 59,
                  height: 50,
                  borderRadius: 8,
                  padding: 8,
                  borderColor: error ? '#DC3545' : '#CED4DA',
                },
              }}
            />
          </YStack>
          <Button fullWidth isLoading={isLoading} onPress={onSave}>
            {t('profile.save')}
          </Button>
        </YStack>
      </KeyboardAwareScrollView>
    </YStack>
  );
};

export default PinSetup;
