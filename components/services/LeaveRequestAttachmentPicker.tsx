import React from 'react';
import { XStack, YStack } from 'tamagui';
import { ImagePickerAsset } from 'expo-image-picker';
import { DocumentPickerAsset } from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import mime from 'mime';
import ImageAndDocPicker from 'ui/general/ImageAndDocPicker';
import RenderFileIcon from 'ui/general/RenderFileIcon';
import { DeleteFileIconSvg, AddIconSvg } from 'assets/icons';
import Typography from 'ui/typography';
import { useTranslation } from 'react-i18next';

interface IFile {
  base64: string;
  type: string;
  ext: string;
  name: string;
}

interface LeaveRequestAttachmentPickerProps {
  onFileChange: (file: IFile | null) => void;
  selectedFile: IFile | null;
  isEnabled: boolean;
}

const LeaveRequestAttachmentPicker: React.FC<
  LeaveRequestAttachmentPickerProps
> = ({ onFileChange, selectedFile, isEnabled }) => {
  const { t } = useTranslation();

  if (!isEnabled) {
    return null;
  }

  return (
    <YStack gap='$8' mb='$16'>
      <Typography size='$16' fontWeight={400} col='#7B7B7B'>
        {t('home.attachments')}
      </Typography>
      <XStack ai='center' gap='$10'>
        {selectedFile ? (
          <XStack
            position='relative'
            h='$64'
            w='$64'
            ai='center'
            jc='center'
            bg='#F7F7F7'
            br='$2'
          >
            <XStack
              pos='absolute'
              top='$-4'
              r='$-4'
              onPress={() => onFileChange(null)}
            >
              <DeleteFileIconSvg />
            </XStack>
            <RenderFileIcon fileType={selectedFile.type} />
          </XStack>
        ) : (
          <ImageAndDocPicker
            onSuccess={async (assets, variant) => {
              const asset = assets[0];
              if (!!asset) {
                if (variant === 'image') {
                  const newAsset = asset as ImagePickerAsset;

                  const base64Data =
                    newAsset.type === 'image'
                      ? (newAsset.base64 as string)
                      : await FileSystem.readAsStringAsync(newAsset.uri, {
                          encoding: 'base64',
                        });

                  const fileType = mime.getType(
                    newAsset.fileName as string
                  ) as string;

                  onFileChange({
                    base64: base64Data,
                    type: fileType,
                    ext: `.${mime.getExtension(fileType)}`,
                    name: newAsset.fileName as string,
                  });
                } else {
                  const newAsset = asset as DocumentPickerAsset;
                  const base64Data = await FileSystem.readAsStringAsync(
                    newAsset.uri,
                    {
                      encoding: FileSystem.EncodingType.Base64,
                    }
                  );
                  const fileType = mime.getType(
                    newAsset.name as string
                  ) as string;
                  onFileChange({
                    base64: base64Data,
                    type: fileType,
                    ext: `.${mime.getExtension(fileType)}`,
                    name: newAsset.name as string,
                  });
                }
              }
            }}
          >
            <XStack
              h='$64'
              w='$64'
              ai='center'
              jc='center'
              bg='#F7F7F7'
              br='$2'
            >
              <AddIconSvg />
            </XStack>
          </ImageAndDocPicker>
        )}
      </XStack>
    </YStack>
  );
};

export default LeaveRequestAttachmentPicker;
