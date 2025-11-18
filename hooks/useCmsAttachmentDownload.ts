import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import mime from 'mime';
import { Toast } from 'react-native-toast-notifications';
import { ICmsAttachmentDownloadType } from 'types & schemas/cms/cms.types';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';

const useCmsAttachmentDownload = (onFullSuccess?: VoidFunction) => {
  return useMutation({
    mutationKey: ['cms/files/fetchById'],
    mutationFn: ({ cmsToken, docId }: { cmsToken: string; docId: number }) =>
      axios.get(`/v1/cms/files/fetchById`, {
        headers: { disable_auto_translation: 'true' },
        params: {
          cms_token: cmsToken,
          attachmentId: docId,
        },
      }),
    onSuccess: async (res: AxiosApiResponse<ICmsAttachmentDownloadType>) => {
      if (res.data.status) {
        const base64Data = res?.data?.result?.fileContent;
        const fileName = `${res?.data?.result?.attachmentId}.${res?.data?.result?.extension}`;
        const fileType = res?.data?.result?.extension;

        const fileUri = FileSystem.documentDirectory + fileName;
        await FileSystem.writeAsStringAsync(fileUri, base64Data, {
          encoding: FileSystem.EncodingType.Base64,
        });

        const isSharingAvailable = await Sharing.isAvailableAsync();
        if (isSharingAvailable) {
          await Sharing.shareAsync(fileUri, {
            mimeType: mime.getType(fileType) as string,
            dialogTitle: `Download ${fileName}`,
          });
        } else {
          console.log('Sharing is not available on this device');
        }
        if (!!onFullSuccess) {
          onFullSuccess();
        }
      } else {
        Toast.show(res?.data?.error?.message_En ?? '', {
          type: 'error',
        });
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data?.error?.message_Ar);
    },
  });
};

export default useCmsAttachmentDownload;
