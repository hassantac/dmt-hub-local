import { NotificationIconSvg } from 'assets/icons';
import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import { AppState, I18nManager, ScrollView } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { Dialog, YStack } from 'tamagui';
import {
  AxiosApiResponse,
  CheckUpdateType,
} from 'types & schemas/common.types';
import Button from 'ui/button';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import Typography from 'ui/typography';
import { disableAutoTranslatorHeaders } from 'utils/axiosInterceptor.utils';
import i18n from 'utils/i18n';
import { screenHeight } from 'utils/screenDimensions';
import * as Linking from 'expo-linking';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';

const UpdateModel = () => {
  const { t } = useTranslation();
  const appState = useRef(AppState.currentState);
  const [show, setShow] = useState(false);

  const { data: updateData, refetch } = useQuery({
    queryKey: ['dmthub/checkUpdates'],
    queryFn: async () =>
      axios.get(`/dmthub/checkUpdates`, disableAutoTranslatorHeaders),
    select: (res: AxiosApiResponse<CheckUpdateType | null>) =>
      res?.data?.result,
  });

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      refetch();
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!!updateData) {
      setShow(true);
    } else {
      setShow(false);
    }
  }, [updateData]);

  return (
    <Dialog open={show}>
      <Dialog.Portal zi='$4'>
        <Dialog.Overlay backgroundColor={'rgba(0,0,0,0.5)'} />
        <Dialog.Content w='100%' p='$0' m='$0' px='$24'>
          <YStack p='$40' ai='center' jc='center' br='$5' bg='white'>
            <NotificationIconSvg />
            <Typography mt='$16' size='$20' semiBold>
              <LanguageContentSwitcher
                titleEn={updateData?.titleEN}
                titleAr={updateData?.titleAR}
              />
            </Typography>
            <ScrollView
              contentContainerStyle={{ maxHeight: screenHeight - 400 }}
            >
              <Markdown
                style={{
                  view: {
                    writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
                  },
                  body: {
                    fontSize: 16,
                    color: '#242424',
                    writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
                  },
                  heading1: {
                    fontSize: 24,
                    fontWeight: 'bold',
                    color: '#242424',
                    writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
                  },
                  heading2: {
                    fontSize: 20,
                    fontWeight: 'bold',
                    color: '#242424',
                    writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
                  },
                }}
              >
                {i18n.language === 'ar'
                  ? updateData?.descriptionMarkdownAr ??
                    updateData?.descriptionMarkdownEn
                  : updateData?.descriptionMarkdownEn}
              </Markdown>
            </ScrollView>
            {updateData?.url ? (
              <Button
                onPress={() => {
                  Linking.openURL(updateData?.url as string);
                }}
                mt='$16'
                fullWidth
                h='$32'
                px='$24'
                variant='success'
              >
                <LanguageContentSwitcher
                  titleEn={updateData?.linkTitleEn}
                  titleAr={updateData?.linkTitleAr}
                />
              </Button>
            ) : null}
            {updateData?.closable ? (
              <Button
                mt='$16'
                fullWidth
                h='$32'
                px='$24'
                bg='#DC3545'
                onPress={() => setShow(false)}
              >
                {t('common.close')}
              </Button>
            ) : null}
          </YStack>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  );
};

export default UpdateModel;
