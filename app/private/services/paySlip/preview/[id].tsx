import { API_BASE_URL, SAEED_AUTH_KEY } from 'config';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import { screenWidth } from 'utils/screenDimensions';
import * as SecureStore from 'expo-secure-store';
import { ChairmanDownloadIconSvg } from 'assets/icons';
import Pdf from 'react-native-pdf';
import IconButton from 'ui/general/IconButton';
import { useTranslation } from 'react-i18next';
import useGlobalState from 'states/global.state';
import usePaySlipDownload from 'hooks/usePaySlipDownload';

const PreviewPaySlip = () => {
  const { t } = useTranslation();

  const { id } = useLocalSearchParams<{
    id: string;
  }>();

  const { top, bottom } = useSafeAreaInsets();
  const docId = id;

  const { fusionToken } = useGlobalState();

  const { mutate: downloadPaySlip, isPending: isLoading } =
    usePaySlipDownload();

  return (
    <YStack pt={top} pb={bottom} f={1}>
      <PrimaryHeader
        hasBackBtn
        title={t('task.previewFile')}
        hasRightAction
        rightAction={
          <IconButton
            icon={ChairmanDownloadIconSvg}
            br='$1'
            bg='#F8F8F8'
            disabled={isLoading}
            onPress={() => {
              downloadPaySlip({
                documentRecordId: Number(docId),
              });
            }}
            isLoading={isLoading}
          />
        }
      />

      <YStack flexGrow={1} pos='relative'>
        <Pdf
          trustAllCerts={false}
          source={{
            uri: `${API_BASE_URL}/v1/oracle-fusion/payslip/document/download?documentsOfRecordId=${docId}`,
            headers: {
              disable_auto_translation: 'true',
              'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
              Authorization: `Bearer ${SecureStore.getItem('app_jwt')}`,
              'oracleFusion-External-Auth': `Bearer ${fusionToken}`,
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

export default PreviewPaySlip;
