import { useMutation } from '@tanstack/react-query';
import { API_BASE_URL, SAEED_AUTH_KEY } from 'config';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as SecureStore from 'expo-secure-store';
import mime from 'mime';
import { AxiosErrorResponse } from 'types & schemas/common.types';
import useGlobalState from 'states/global.state';

interface IBodyType {
  documentRecordId: number;
  attachmentId: number;
  docType: string;
}

const useFusionLetterDownload = (onFullSuccess?: VoidFunction) => {
  return useMutation({
    mutationKey: ['oracle-fusion/task/fetchAttachments'],
    mutationFn: async ({
      documentRecordId,
      docType,
      attachmentId,
    }: IBodyType) => {
      const extension = mime.getExtension(docType);
      const downloadPath =
        FileSystem.cacheDirectory + `temp-${Date.now()}.${extension}`;

      try {
        const { uri } = await FileSystem.downloadAsync(
          `${API_BASE_URL}/v1/oracle-fusion/salary/letters/attachment/download?documentRecordId=${documentRecordId}&attachmentId=${attachmentId}`,
          downloadPath,
          {
            headers: {
              Accept: mime.getType(docType) as string,
              disable_auto_translation: 'true',
              'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
              Authorization: `Bearer ${SecureStore.getItem('app_jwt')}`,
              'oracleFusion-External-Auth': `Bearer ${
                useGlobalState.getState().fusionToken
              }`,
            },
          }
        );
        return uri;
      } catch (error) {
        console.error('Download error:', error);
        throw error;
      }
    },
    onSuccess: async (fileUri: string, ctx) => {
      try {
        const extension = mime.getExtension(ctx?.docType);
        const fileName = `${new Date().getTime()}.${extension}`;
        const newFileUri = FileSystem.cacheDirectory + fileName;

        // Move the temporary file to its final location
        await FileSystem.moveAsync({
          from: fileUri,
          to: newFileUri,
        });

        const isSharingAvailable = await Sharing.isAvailableAsync();
        if (isSharingAvailable) {
          await Sharing.shareAsync(newFileUri, {
            mimeType: mime.getType(ctx?.docType) as string,
            dialogTitle: `Download ${fileName}`,
          });
        } else {
          console.log('Sharing is not available on this device');
        }
        if (!!onFullSuccess) {
          onFullSuccess();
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

export default useFusionLetterDownload;
