import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import Pdf from 'react-native-pdf';
import Typography from 'ui/typography';
import useGlobalState from 'states/global.state';
import { useEffect } from 'react';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ICmsAttachmentType } from 'types & schemas/cms/cms.types';
import { screenWidth } from 'utils/screenDimensions';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import CmsBottomTabs from 'components/cms/CmsBottomTabs';
import i18n from 'utils/i18n';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL, SAEED_AUTH_KEY } from 'config';

type IParamsType = {
  id: string;
  inboxType: string;
  subject: string;
  isAlreadyRead: 'True' | 'False';
  tsfId: string;
  tsfFromName?: string;
  tsfFrom?: string;
  tsfFromStructure?: string;
  canSign: 'True' | 'False';
};

const ViewDocument = () => {
  const queryClient = useQueryClient();
  const { top } = useSafeAreaInsets();
  const { cmsToken } = useGlobalState();

  const {
    id,
    tsfId,
    isAlreadyRead,
    subject,
    inboxType,
    tsfFromName,
    tsfFrom,
    tsfFromStructure,
    canSign,
  } = useLocalSearchParams<IParamsType>();

  const { data: cmsAttachments = [], isLoading: attachmentsLoading } = useQuery(
    {
      queryKey: ['cms/attachments/fetchById', id],
      queryFn: async () =>
        axios.get(`/v1/cms/attachments/fetchById`, {
          params: {
            cms_token: cmsToken,
            documentId: id,
            language: i18n.language === 'en' ? 'EN' : 'AR',
          },
        }),
      select: (res: AxiosApiResponse<ICmsAttachmentType[]>) => {
        return res.data.result ?? [];
      },
      enabled: Boolean(id && cmsToken),
    }
  );

  const { mutate: markAsRead } = useMutation({
    mutationKey: ['cms/markAsRead'],
    mutationFn: async () =>
      axios.post('/v1/cms/markAsRead', {
        cmsToken: cmsToken,
        language: i18n.language === 'en' ? 'EN' : 'AR',
        transferId: tsfId,
      }),
    onSuccess: res => {
      if (res?.data?.status) {
        queryClient.invalidateQueries({ queryKey: ['cms/documentInbox/list'] });
      }
    },
  });

  useEffect(() => {
    if (
      isAlreadyRead === 'False' &&
      tsfId &&
      (inboxType === '2' || inboxType === '10')
    ) {
      markAsRead();
    }
  }, [isAlreadyRead, tsfId]);

  useEffect(() => {
    return () => {
      queryClient.removeQueries({
        queryKey: ['cms/files/fetchById'],
      });
    };
  }, []);

  return (
    <YStack f={1} pt={top + 16} flexGrow={1} bg='white'>
      <PrimaryHeader />
      <YStack px='$18' py='$10'>
        <Typography size='$18' semiBold col='black'>
          {subject ?? ''}
        </Typography>
      </YStack>
      <YStack flexGrow={1} pos='relative'>
        {attachmentsLoading ? (
          <XStack f={1} ai='center' jc='center'>
            <DefaultSpinner />
          </XStack>
        ) : !!cmsAttachments && cmsAttachments?.length > 0 ? (
          <Pdf
            trustAllCerts={false}
            source={{
              uri: `${API_BASE_URL}v1/cms/files/stream/fetchById?cms_token=${cmsToken}&attachmentId=${cmsAttachments[0]?.id}`,
              headers: {
                'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
                Authorization: `Bearer ${SecureStore.getItem('app_jwt')}`,
              },
              method: 'GET',
            }}
            renderActivityIndicator={() => <DefaultSpinner size={50} />}
            onLoadComplete={numberOfPages => {
              console.log(`Number of pages: ${numberOfPages}`);
            }}
            onPageChanged={page => {
              console.log(`Current page: ${page}`);
            }}
            onError={error => {
              console.log(error);
            }}
            onPressLink={uri => {
              console.log(`Link pressed: ${uri}`);
            }}
            style={{
              flex: 1,
              width: screenWidth,
            }}
          />
        ) : null}
      </YStack>
      <CmsBottomTabs
        subject={subject}
        inboxType={inboxType}
        docId={id}
        tsfId={tsfId}
        tsfFromName={tsfFromName}
        tsfFrom={tsfFrom}
        tsfFromStructure={tsfFromStructure}
        canSign={canSign}
      />
    </YStack>
  );
};

export default ViewDocument;
