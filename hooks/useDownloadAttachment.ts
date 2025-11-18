import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Toast } from 'react-native-toast-notifications';
import {
  AxiosDocApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { IDocumentType } from 'types & schemas/links.types';

const useDownloadAttachment = (onFullSuccess?: VoidFunction) => {
  return useMutation({
    mutationKey: ['document/download/base64'],
    mutationFn: (docId: string) =>
      axios.get(`/v1/document/download/base64?extDocId=${encodeURI(docId!)}`, {
        headers: { disable_auto_translation: 'true' },
      }),
    onSuccess: async (res: AxiosDocApiResponse<IDocumentType>) => {
      if (res.data.result) {
        const base64Data = res?.data?.document?.documentContent;
        const fileName = res?.data?.document?.documentName;
        const fileType = res?.data?.document?.documentType;

        const fileUri = FileSystem.documentDirectory + fileName;
        await FileSystem.writeAsStringAsync(fileUri, base64Data, {
          encoding: FileSystem.EncodingType.Base64,
        });

        const isSharingAvailable = await Sharing.isAvailableAsync();
        if (isSharingAvailable) {
          await Sharing.shareAsync(fileUri, {
            mimeType: fileType,
            dialogTitle: `Download ${fileName}`,
          });
        } else {
          console.log('Sharing is not available on this device');
        }
        if (!!onFullSuccess) {
          onFullSuccess();
        }
      } else {
        Toast.show(res?.data?.errorDescription ?? '', {
          type: 'error',
        });
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data?.error?.message_Ar);
    },
  });
};

export default useDownloadAttachment;
