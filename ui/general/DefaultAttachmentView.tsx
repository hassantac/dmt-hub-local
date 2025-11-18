import { DownloadIconSvg } from 'assets/icons';
import React from 'react';
import { XStack } from 'tamagui';
import { TypographyText } from 'ui/typography';
import RenderFileIcon from './RenderFileIcon';
import { IGeneralDocType } from 'types & schemas/common.types';
import useDownloadAttachment from 'hooks/useDownloadAttachment';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

const DefaultAttachmentView: React.FC<IGeneralDocType> = ({
  contentType,
  docName,
  externalDocumentId,
}) => {
  const { mutate: downloadAttachment, isPending: isLoading } =
    useDownloadAttachment();

  return (
    <XStack
      ai='center'
      bc='#ffe0e0'
      px='$12'
      py='$10'
      w='100%'
      gap='$5'
      jc='space-between'
      mb='$10'
      borderRadius={12}
    >
      <XStack f={1} ai='center' gap='$15'>
        <XStack>
          <RenderFileIcon fileType={contentType} />
        </XStack>
        <TypographyText
          f={1}
          fontSize='$16'
          textDecorationLine='underline'
          numberOfLines={1}
        >
          {docName}
        </TypographyText>
      </XStack>
      <XStack
        p='$10'
        backgroundColor={'#e52323'}
        borderRadius={12}
        disabled={isLoading}
        onPress={() => downloadAttachment(externalDocumentId)}
      >
        {isLoading ? <DefaultSpinner color='#fff' /> : <DownloadIconSvg />}
      </XStack>
    </XStack>
  );
};

export default DefaultAttachmentView;
