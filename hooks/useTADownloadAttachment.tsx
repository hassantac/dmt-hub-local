import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useTranslation } from 'react-i18next';
import { Toast } from 'react-native-toast-notifications';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { ITADocumentType } from 'types & schemas/links.types';

interface IBodyType {
  requestId: number;
  fileExtension: string;
  serviceType: string;
}

const useTADownloadAttachment = () => {
  const [t] = useTranslation();
  return useMutation({
    mutationKey: ['ta/downloadAttachment'],
    mutationFn: ({ requestId, fileExtension, serviceType }: IBodyType) =>
      axios.get(
        `/v1/ta/downloadAttachment?requestId=${requestId}&fileExtension=${fileExtension}&serviceType=${serviceType}`,
        {
          headers: {
            disable_auto_translation: 'true',
          },
        }
      ),
    onSuccess: async (res: AxiosApiResponse<ITADocumentType>, ctx) => {
      if (res.data.status) {
        const base64Data = res?.data?.result?.content;
        const fileName = `${ctx?.requestId}.${res?.data?.result?.contentType
          ?.split('/')
          .pop()}`;
        const fileType = res?.data?.result?.contentType;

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
      } else {
        const result = res?.data?.result;
        const errorMessage =
          typeof result === 'string'
            ? result
            : res?.data?.error?.message_En ?? t('login.somethingWentWrong');
        Toast.show(errorMessage, {
          type: 'error',
        });
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data?.error?.message_Ar);
    },
  });
};

export default useTADownloadAttachment;
