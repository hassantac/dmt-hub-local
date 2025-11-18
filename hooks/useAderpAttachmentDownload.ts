import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import mime from 'mime';
import { Toast } from 'react-native-toast-notifications';

type DownloadParams = {
  fileContent: string; // base64 string
  attachmentId: number | string;
  extension: string;
  onFullSuccess?: VoidFunction;
};

const useAderpAttachmentDownload = () => {
  const downloadAttachment = async ({
    fileContent,
    attachmentId,
    extension,
    onFullSuccess,
  }: DownloadParams) => {
    try {
      const fileName = `${attachmentId}.${extension}`;
      const fileUri = FileSystem.documentDirectory + fileName;

      await FileSystem.writeAsStringAsync(fileUri, fileContent, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const isSharingAvailable = await Sharing.isAvailableAsync();

      if (isSharingAvailable) {
        await Sharing.shareAsync(fileUri, {
          mimeType: mime.getType(extension) || undefined,
          dialogTitle: `Download ${fileName}`,
        });
      } else {
        console.log('Sharing is not available on this device');
      }

      if (onFullSuccess) {
        onFullSuccess();
      }
    } catch (error) {
      console.error('Download error:', error);
      Toast.show('Failed to download the file.', { type: 'error' });
    }
  };

  return downloadAttachment;
};

export default useAderpAttachmentDownload;
