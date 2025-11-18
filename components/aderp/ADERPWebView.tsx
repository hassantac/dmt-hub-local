import { YStack } from 'tamagui';
import { FC, useRef } from 'react';
import { Modal } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import WebView from 'react-native-webview';
import useAderpUser from 'hooks/useAderpUser';
import { useMutation, useQuery } from '@tanstack/react-query';
import useGlobalState from 'states/global.state';
import axios, { AxiosResponse } from 'axios';
import i18n from 'utils/i18n';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import { AxiosErrorResponse } from 'types & schemas/common.types';
import mime from 'mime';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { arrayBufferToBase64 } from 'utils/arrayBufferToBase64';

type ViewAttachmentType = {
  userName: string;
  sessionLang: string;
  empHrmsId: string;
  orgId: string;
  requestURL: string;
};

interface PropTypes {
  open: boolean;
  handleClose: VoidFunction;
  url?: string;
  empHrmsId: string;
  orgId: string;
}

const ADERPWebView: FC<PropTypes> = ({
  open,
  handleClose,
  url,
  empHrmsId,
  orgId,
}) => {
  const webViewRef = useRef<WebView>(null);
  const { top } = useSafeAreaInsets();
  const { t } = useTranslation();
  const { user } = useGlobalState();
  const { aderpUSer } = useAderpUser({ empHrmsId, orgId });

  const { data: detailHtml, isLoading } = useQuery({
    queryKey: ['v1/aderp/fetchMoreDetails', url, user?.empHrmsId],
    queryFn: async () =>
      axios.post(`/v1/aderp/fetchMoreDetails`, {
        sessionLang: i18n.language === 'en' ? 'US' : 'AR',
        userName: aderpUSer?.userName,
        empHrmsId: empHrmsId,
        orgId: orgId,
        requestURL: url,
      }),
    select: (res: AxiosResponse<string>) => {
      return res.data;
    },
    enabled: Boolean(user?.empHrmsId && aderpUSer?.userName && !!url && open),
  });

  const { mutate: fetchAttachment, isPending: attachmentLoading } = useMutation(
    {
      mutationKey: ['v1/aderp/viewAttachments'],
      mutationFn: async (body: ViewAttachmentType) => {
        const response = await axios.post(`/v1/aderp/viewAttachments`, body, {
          responseType: 'arraybuffer',
        });
        const contentType = response?.headers['content-type'];
        return {
          buffer: response.data,
          contentType,
        };
      },
      onSuccess: async ({ buffer, contentType }) => {
        const base64 = arrayBufferToBase64(buffer);
        const extension = mime.getExtension(contentType) || 'bin';
        const fileName = `${new Date().getTime()}.${extension}`;
        const fileUri = `${FileSystem.documentDirectory}${fileName}`;

        await FileSystem.writeAsStringAsync(fileUri, base64, {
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
      },
      onError: (err: AxiosErrorResponse) => {
        console.log('error-->', err?.response?.data?.error.message_Ar);
      },
    }
  );

  return (
    <Modal animationType='fade' transparent visible={open}>
      <YStack f={1} pt={top + 5} bg='white'>
        <PrimaryHeader
          hasBackBtn
          title={t('inbox.details')}
          onPressBack={() => {
            handleClose();
          }}
        />
        <YStack flexGrow={1}>
          {isLoading ? (
            <YStack pos={'relative'} px='$16'>
              <CustomSkeleton height={140} width='100%' borderRadius={12} />
              <CustomSkeleton height={100} width='100%' borderRadius={12} />
              <CustomSkeleton height={60} width='100%' borderRadius={12} />
              <CustomSkeleton height={20} width='75%' borderRadius={10} />
              <CustomSkeleton height={20} width='40%' borderRadius={10} />
            </YStack>
          ) : !!detailHtml ? (
            <>
              <WebView
                ref={webViewRef}
                incognito={true}
                originWhitelist={['*']}
                source={{
                  html: detailHtml,
                }}
                // onShouldStartLoadWithRequest={state => {
                //   if (!attachmentLoading) {
                //     const innerUrl: string = state.url;
                //     if (innerUrl?.includes('ntfEvent=viewAttachment')) {
                //       fetchAttachment({
                //         sessionLang: i18n.language === 'en' ? 'US' : 'AR',
                //         userName: aderpUSer?.userName as string,
                //         empHrmsId: empHrmsId,
                //         orgId: orgId,
                //         requestURL: `${url?.split('HTML')[0]}HTML/${innerUrl}`,
                //       });
                //     }
                //   }
                //   return true;
                // }}
              />
            </>
          ) : null}
        </YStack>
      </YStack>
    </Modal>
  );
};

export default ADERPWebView;
