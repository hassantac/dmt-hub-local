import { useMutation } from '@tanstack/react-query';
import { API_BASE_URL, SAEED_AUTH_KEY } from 'config';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as SecureStore from 'expo-secure-store';
import mime from 'mime';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import useGlobalState from 'states/global.state';
import axios from 'axios';
import { IPaySlipDocumentInfoType } from 'types & schemas/paySlip/paySlip.types';

interface IBodyType {
  documentRecordId: number;
}

const usePaySlipDownload = (onFullSuccess?: VoidFunction) => {
  return useMutation({
    mutationKey: ['oracle-fusion/payslip/document/download'],
    mutationFn: async ({ documentRecordId }: IBodyType) => {
      try {
        const response: AxiosApiResponse<IPaySlipDocumentInfoType[]> =
          await axios.get(
            `/v1/oracle-fusion/payslip/document/info?documentsOfRecordId=${documentRecordId}`
          );
        const contentType = response?.data?.result?.length
          ? response?.data?.result[0]?.contentType
          : '';
        const extension = mime.getExtension(contentType as string);

        const downloadPath =
          FileSystem.cacheDirectory + `temp-${Date.now()}.${extension}`;
        const { uri } = await FileSystem.downloadAsync(
          `${API_BASE_URL}/v1/oracle-fusion/payslip/document/download?documentsOfRecordId=${documentRecordId}`,
          downloadPath,
          {
            headers: {
              Accept: mime.getType(contentType as string) as string,
              disable_auto_translation: 'true',
              'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
              Authorization: `Bearer ${SecureStore.getItem('app_jwt')}`,
              'oracleFusion-External-Auth': `Bearer ${
                useGlobalState.getState().fusionToken
              }`,
            },
          }
        );
        return { fileUri: uri, attachment: response?.data?.result[0] };
      } catch (error) {
        console.error('Download error:', error);
        throw error;
      }
    },
    onSuccess: async ({
      fileUri,
      attachment,
    }: {
      fileUri: string;
      attachment?: IPaySlipDocumentInfoType;
    }) => {
      try {
        const fileName = `${attachment?.name}`;
        const newFileUri = FileSystem.cacheDirectory + fileName;

        // Move the temporary file to its final location
        await FileSystem.moveAsync({
          from: fileUri,
          to: newFileUri,
        });

        const isSharingAvailable = await Sharing.isAvailableAsync();
        if (isSharingAvailable) {
          await Sharing.shareAsync(newFileUri, {
            mimeType: mime.getType(attachment?.contentType as string) as string,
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

export default usePaySlipDownload;
