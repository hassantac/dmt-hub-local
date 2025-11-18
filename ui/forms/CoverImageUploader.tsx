import { FC } from 'react';
import { Image, XStack, YStack, YStackProps } from 'tamagui';
import { Base64FileUploadType } from 'types & schemas/common.types';
import * as ImagePicker from 'expo-image-picker';
import Typography from 'ui/typography';
import { AddImageIconSvg } from 'assets/icons';

export interface ICoverImagePropsType {
  UploaderContainerProps?: YStackProps;
  ContainerProps?: YStackProps;
  label: string;
  value?: Base64FileUploadType | null;
  onImageSelect: (val: Base64FileUploadType) => void;
  errorMessage?: string;
  hasError?: boolean;
}

const CoverImageUploader: FC<ICoverImagePropsType> = ({
  ContainerProps = {},
  UploaderContainerProps = {},
  hasError,
  errorMessage,
  value,
  onImageSelect,
  label,
}) => {
  const onPressImagePicker = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 1,
      base64: true,
    });

    const image = result?.assets?.[0];

    if (!image) return;

    onImageSelect({
      file_content: image.base64,
      file_name: image.fileName,
      file_extension: image.mimeType?.split('/')[1],
      file_identifier: '',
      file_path: '',
    });
  };

  return (
    <YStack w='100%' {...ContainerProps}>
      <YStack
        w='50%'
        br='$3'
        p='$10'
        h='$120'
        bw='$1'
        boc={hasError ? '$red/300' : 'transparent'}
        bg='#F5F5F5'
        ai='center'
        jc='center'
        {...UploaderContainerProps}
        onPress={onPressImagePicker}
      >
        {value && (value?.file_path || value?.file_content) ? (
          <>
            {value?.file_content ? (
              <Image
                source={{
                  uri: `data:image/${value?.file_extension};base64,${value?.file_content}`,
                }}
                h='100%'
                w='100%'
                resizeMode='stretch'
              />
            ) : (
              <Image
                source={{ uri: value.file_path as string }}
                h='100%'
                w='100%'
                resizeMode='stretch'
              />
            )}
          </>
        ) : (
          <>
            <XStack
              w='$40'
              h='$40'
              ai='center'
              jc='center'
              br='$5'
              p='$10'
              bg='$gray/200'
              mb='$7'
            >
              <AddImageIconSvg />
            </XStack>
            <Typography size='$12' col='black'>
              {value ? `${value.file_name} selected` : label}
            </Typography>
          </>
        )}
      </YStack>
      {hasError && !!errorMessage && (
        <Typography col='$red/300' fontSize='$12' ml='$10'>
          {errorMessage}
        </Typography>
      )}
    </YStack>
  );
};

export default CoverImageUploader;
