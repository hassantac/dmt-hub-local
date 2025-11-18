import { ShowLessIconSvg, ShowMoreIconSvg } from 'assets/icons';
import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView } from 'react-native';
import WebView from 'react-native-webview';
import { XStack, YStack, YStackProps } from 'tamagui';
import { IDmtInboxDetailType } from 'types & schemas/inbox/inbox.types';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import Typography from 'ui/typography';

interface IPropsType {
  ContainerProps?: YStackProps;
  inboxFields: IDmtInboxDetailType['fields'];
  headingEn: string;
  headingAr: string;
  collapsable: boolean;
  renderAsHtml?: boolean;
}

const DmtInboxRequestDetails: FC<IPropsType> = ({
  inboxFields = [],
  ContainerProps = {},
  headingAr,
  headingEn,
  collapsable,
  renderAsHtml,
}) => {
  const { t } = useTranslation();

  const [open, setOpen] = useState(false);

  const newFields = !collapsable
    ? inboxFields
    : open
    ? inboxFields
    : inboxFields?.slice(0, 3);

  return (
    <YStack
      f={1}
      bg='#F8F8F8'
      br='$3'
      pt='$24'
      pb='$10'
      px='$16'
      mb='$24'
      {...ContainerProps}
    >
      <XStack w='100%' ai='center' jc='space-between' mb='$25'>
        <Typography size={'$14'} medium col='#000'>
          <LanguageContentSwitcher titleAr={headingAr} titleEn={headingEn} />
        </Typography>
      </XStack>
      <YStack f={1}>
        {newFields?.map(val => (
          <YStack w='100%' gap='$8' mb='$10' key={val.labelEn}>
            <Typography size='$14' color='#7B7B7B'>
              <LanguageContentSwitcher
                titleEn={val.labelEn}
                titleAr={val.labelAr}
              />
            </Typography>
            <XStack
              px='$12'
              py='$16'
              bg='white'
              bw='$1'
              boc='#E8E8E8'
              br='$3'
              maxHeight={renderAsHtml ? '$400' : '$170'}
            >
              <ScrollView nestedScrollEnabled>
                {renderAsHtml ? (
                  <WebView
                    originWhitelist={['*']}
                    source={{
                      html: `
                        <html>
                          <head>
                            <meta name="viewport" content="width=device-width, initial-scale=1.0">
                          </head>
                          <body>
                            ${val.valueEn?.replace(/\\"/g, '"')}
                          </body>
                        </html>
                      `,
                    }}
                    style={{ flex: 1, height: 400 }}
                  />
                ) : (
                  <Typography size='$14' col='#000'>
                    <LanguageContentSwitcher
                      titleEn={val.valueEn}
                      titleAr={val.valueAr}
                    />
                  </Typography>
                )}
              </ScrollView>
            </XStack>
          </YStack>
        ))}
        {collapsable && inboxFields?.length > 3 ? (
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
        ) : null}
      </YStack>
    </YStack>
  );
};

export default DmtInboxRequestDetails;
