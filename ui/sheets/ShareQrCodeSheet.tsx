import { Portal, XStack, YStack } from 'tamagui';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { FC, RefObject, useState } from 'react';
import { ShareIconSvg } from 'assets/icons';
import Typography from 'ui/typography';
import Button from 'ui/button';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import useGlobalState from 'states/global.state';
import { Toast } from 'react-native-toast-notifications';
import { Platform } from 'react-native';
import { useTranslation } from 'react-i18next';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
};

const ShareQrCodeSheet: FC<IPropsType> = ({ bottomSheetRef }) => {
  const { user } = useGlobalState();

  const [vLoading, setVLoading] = useState(false);
  const [qLoading, setQLoading] = useState(false);
  const [t] = useTranslation();

  const shareVCard = async () => {
    setVLoading(true);

    const vCardFilename = `${FileSystem.documentDirectory}contact.vcf`;
    await FileSystem.writeAsStringAsync(vCardFilename, user?.vcard as string);
    if (!(await Sharing.isAvailableAsync())) {
      Toast.show(t('toast.sharingNotAvailable'), {
        type: 'error',
      });
      setVLoading(false);
      return;
    }
    await Sharing.shareAsync(vCardFilename, {
      mimeType: Platform.OS === 'ios' ? 'text/vcard' : 'text/x-vcard',
      dialogTitle: `${user?.nameEn}`,
    });
    setVLoading(false);
  };

  const shareQrCode = async () => {
    setQLoading(true);
    try {
      const filename = `${FileSystem.cacheDirectory}qrcode_${Date.now()}.png`;

      await FileSystem.writeAsStringAsync(filename, user?.qrCode as string, {
        encoding: FileSystem.EncodingType.Base64,
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filename, {
          mimeType: 'image/png',
          dialogTitle: `${user?.nameEn}`,
        });
      } else {
        console.warn('Sharing is not available on this device');
      }
    } catch (error) {
      console.error('Error sharing QR code:', error);
      // Handle the error (e.g., show an error message to the user)
    } finally {
      setQLoading(false);
    }
  };

  return (
    <Portal zi='$4'>
      <BottomSheet
        handleIndicatorStyle={{ width: 100, backgroundColor: '#E3E3E3' }}
        backdropComponent={dropProps => (
          <BottomSheetBackdrop
            {...dropProps}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
          />
        )}
        index={-1}
        containerStyle={{
          borderRadius: 0,
        }}
        ref={bottomSheetRef}
        snapPoints={[256]}
        enablePanDownToClose
      >
        <YStack f={1} p='$16'>
          <XStack ai='center' gap='$14' mb='$31'>
            <ShareIconSvg color='#101010' />
            <Typography size='$16' semiBold>
              {t('services.shareInformation')}
            </Typography>
          </XStack>
          <Button
            mb='$16'
            onPress={shareVCard}
            isLoading={vLoading}
            disabled={qLoading}
          >
            {t('services.shareContact')}
          </Button>
          <Button
            variant='outlinedPrimary'
            onPress={shareQrCode}
            isLoading={qLoading}
            disabled={vLoading}
          >
            {t('services.shareQRCode')}
          </Button>
        </YStack>
      </BottomSheet>
    </Portal>
  );
};

export default ShareQrCodeSheet;
