import {
  DmtInboxDownloadIconSvg,
  DmtInboxFilePreviewIconSvg,
  ShowLessIconSvg,
  ShowMoreIconSvg,
} from 'assets/icons';
import { router } from 'expo-router';
import useDownloadAttachment from 'hooks/useDownloadAttachment';
import { includes } from 'lodash';
import { FC, Fragment, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Square, XStack, YStack, YStackProps } from 'tamagui';
import { IDmtInboxDetailType } from 'types & schemas/inbox/inbox.types';
import IconButton from 'ui/general/IconButton';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import RenderFileIcon from 'ui/general/RenderFileIcon';
import Typography from 'ui/typography';

interface IPropsType {
  ContainerProps?: YStackProps;
  documents: IDmtInboxDetailType['documents'];
}

const DmtInboxAttachments: FC<IPropsType> = ({
  documents,
  ContainerProps = {},
}) => {
  const { t } = useTranslation();

  const [downloadingItem, setDownloadingItem] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const newFields = open ? documents : documents?.slice(0, 3);

  const { mutate, isPending } = useDownloadAttachment(() => {
    setDownloadingItem(null);
  });

  if (!documents?.length) {
    return <></>;
  }

  return (
    <YStack
      f={1}
      bg='#F8F8F8'
      br='$3'
      py='$27'
      px='$16'
      mb='$16'
      {...ContainerProps}
    >
      <Typography size='$14' medium col='#000' mb='$18'>
        {t('home.attachments')}
      </Typography>
      {newFields?.map((val, idx) => (
        <Fragment key={idx}>
          {val.documentInfo?.map(doc => {
            const isPreviewAllowed =
              includes(doc?.contentType, 'video') ||
              includes(doc?.contentType, 'pdf') ||
              includes(doc?.contentType, 'image');

            return (
              <XStack
                p='$8'
                bg='#fff'
                br='$3'
                mb='$8'
                ai='center'
                gap='$8'
                key={doc?.docId}
              >
                <XStack f={1} ai={'center'} gap='$2'>
                  <Square
                    size='$40'
                    ai='center'
                    jc='center'
                    p='$6'
                    bg='#F8F8F8'
                    br='$2'
                  >
                    <RenderFileIcon
                      fileType={doc?.contentType}
                      color='#3B4755'
                      size={25}
                    />
                  </Square>
                  <Typography size='$12' medium col='#000'>
                    <LanguageContentSwitcher
                      titleAr={val.fileNameAr}
                      titleEn={val.fileNameEn}
                    />
                  </Typography>
                </XStack>
                <XStack gap='$8' ai='center'>
                  <IconButton
                    h='$26'
                    w='$26'
                    rounded
                    bg='#F8F8F8'
                    icon={DmtInboxDownloadIconSvg}
                    onPress={() => {
                      setDownloadingItem(doc?.externalDocumentId);
                      mutate(doc?.externalDocumentId);
                    }}
                    isLoading={
                      isPending && downloadingItem === doc?.externalDocumentId
                    }
                  />
                  {isPreviewAllowed ? (
                    <IconButton
                      h='$26'
                      w='$26'
                      rounded
                      bg='#F8F8F8'
                      icon={DmtInboxFilePreviewIconSvg}
                      onPress={() => {
                        router.navigate({
                          pathname: '/private/previewFiles',
                          params: {
                            docId: doc?.externalDocumentId,
                            docType: doc?.contentType,
                          },
                        });
                      }}
                    />
                  ) : null}
                </XStack>
              </XStack>
            );
          })}
        </Fragment>
      ))}
      {documents?.length > 3 && (
        <XStack
          w='100%'
          py='$20'
          ai='center'
          jc='center'
          gap='$7'
          onPress={() => {
            setOpen(!open);
          }}
        >
          <Typography size='$16' medium col='#5C5C5C'>
            {open ? t('inbox.showLess') : t('inbox.showMore')}
          </Typography>
          {open ? <ShowLessIconSvg /> : <ShowMoreIconSvg />}
        </XStack>
      )}
    </YStack>
  );
};

export default DmtInboxAttachments;
