import { useMutation } from '@tanstack/react-query';
import { API_BASE_URL, SAEED_AUTH_KEY } from 'config';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as SecureStore from 'expo-secure-store';
import { AxiosErrorResponse } from 'types & schemas/common.types';

interface IBodyType {
  toDate: string;
  fromDate: string;
  lang: string;
}

const useDownloadTaReport = () => {
  return useMutation({
    mutationKey: ['ta/downloadReport'],
    mutationFn: async ({ toDate, fromDate, lang }: IBodyType) => {
      const downloadPath = FileSystem.cacheDirectory + `temp-${Date.now()}.pdf`;

      try {
        const { uri } = await FileSystem.downloadAsync(
          `${API_BASE_URL}/v1/ta/downloadReport?fromDate=${fromDate}&toDate=${toDate}&lang=${lang}`,
          downloadPath,
          {
            headers: {
              Accept: 'application/pdf',
              disable_auto_translation: 'true',
              'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
              Authorization: `Bearer ${SecureStore.getItem('app_jwt')}`,
            },
          }
        );
        return uri;
      } catch (error) {
        console.error('Download error:', error);
        throw error;
      }
    },
    onSuccess: async (fileUri: string) => {
      try {
        const fileName = `pdf-${new Date().getTime()}.pdf`;
        const newFileUri = FileSystem.cacheDirectory + fileName;

        // Move the temporary file to its final location
        await FileSystem.moveAsync({
          from: fileUri,
          to: newFileUri,
        });

        const isSharingAvailable = await Sharing.isAvailableAsync();
        if (isSharingAvailable) {
          await Sharing.shareAsync(newFileUri, {
            mimeType: 'application/pdf',
            dialogTitle: `Download ${fileName}`,
          });
        } else {
          console.log('Sharing is not available on this device');
        }
      } catch (error) {
        console.error('Sharing error:', error);
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data?.error?.message_Ar);
    },
  });
};

export default useDownloadTaReport;
