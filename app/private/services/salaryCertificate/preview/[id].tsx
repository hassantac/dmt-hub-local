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
import useFusionLetterDownload from 'hooks/useFusionLetterDownload';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ISalaryLetterAttachmentType } from 'types & schemas/salaryCertificate/salaryCertificate.types';
import LoaderComponent from 'ui/general/LoaderComponent';
import useGlobalState from 'states/global.state';

const PreviewSalaryCertificate = () => {
  const { t } = useTranslation();

  const { id } = useLocalSearchParams<{
    id: string;
  }>();

  const { top, bottom } = useSafeAreaInsets();
  const docId = id;

  const { fusionToken } = useGlobalState();

  const { data: attachment, isLoading } = useQuery({
    queryKey: ['oracle-fusion/salary/letters/attachment', docId],
    queryFn: async () =>
      axios.get(
        `/v1/oracle-fusion/salary/letters/attachment?documentRecordId=${docId}`
      ),
    select: (res: AxiosApiResponse<ISalaryLetterAttachmentType[]>) => {
      return res.data.result?.length ? res.data.result[0] : null;
    },
    enabled: !!docId,
  });

  const { mutate, isPending } = useFusionLetterDownload();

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
            disabled={isPending || isLoading}
            onPress={() => {
              mutate({
                documentRecordId: Number(docId),
                attachmentId: attachment?.attachmentId as number,
                docType: attachment?.contentType as string,
              });
            }}
            isLoading={isPending}
          />
        }
      />

      <LoaderComponent
        isLoading={isLoading}
        hasData={!!attachment}
        errorMessage='common.noAttachment'
      >
        <YStack flexGrow={1} pos='relative'>
          <Pdf
            trustAllCerts={false}
            source={{
              uri: `${API_BASE_URL}/v1/oracle-fusion/salary/letters/attachment/download?documentRecordId=${docId}&attachmentId=${attachment?.attachmentId}`,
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
      </LoaderComponent>
    </YStack>
  );
};

export default PreviewSalaryCertificate;
