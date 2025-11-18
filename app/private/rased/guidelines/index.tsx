import { API_BASE_URL, SAEED_AUTH_KEY } from 'config';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import { screenWidth } from 'utils/screenDimensions';
import * as SecureStore from 'expo-secure-store';
import Pdf from 'react-native-pdf';
import { useTranslation } from 'react-i18next';

const RasedGuidelines = () => {
  const { t } = useTranslation();

  const { top, bottom } = useSafeAreaInsets();

  return (
    <YStack pt={top} pb={bottom} f={1}>
      <PrimaryHeader hasBackBtn title={t('hive.guidelines')} hasRightAction />

      <YStack flexGrow={1} pos='relative'>
        <Pdf
          trustAllCerts={false}
          source={{
            uri: `${API_BASE_URL}v1/rasid/downloadGuidlines`,
            headers: {
              'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
              Authorization: `Bearer ${SecureStore.getItem('app_jwt')}`,
            },
            method: 'GET',
          }}
          renderActivityIndicator={() => <DefaultSpinner size={50} />}
          onLoadComplete={numberOfPages => {
            console.log(`Number of pages: ${numberOfPages}`);
          }}
          onPageChanged={page => {
            console.log(`Current page: ${page}`);
          }}
          onError={error => {
            console.log(error);
          }}
          onPressLink={uri => {
            console.log(`Link pressed: ${uri}`);
          }}
          style={{
            flex: 1,
            width: screenWidth,
          }}
        />
      </YStack>
    </YStack>
  );
};

export default RasedGuidelines;
