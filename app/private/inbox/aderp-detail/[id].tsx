import BottomSheet from '@gorhom/bottom-sheet';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ADERPBookIconSVG,
  ADERPFileIconSVG,
  AttachedIconSvg,
  BookIconSVG,
  DoubleRightArrowIconSVG,
  UserCircleSvg,
} from 'assets/icons';
import axios from 'axios';
import ADERPAttachmentBottomSheet from 'components/aderp/ADERPAttachmentBottomSheet';
import ADERPWebView from 'components/aderp/ADERPWebView';
import OTPVerifySheet from 'components/aderp/OTPVerifySheet';
import { router, useLocalSearchParams } from 'expo-router';
import useAderpUser from 'hooks/useAderpUser';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Toast } from 'react-native-toast-notifications';
import { ScrollView, Square, XStack, YStack } from 'tamagui';
import {
  IADERPActions,
  IADERPDetails,
} from 'types & schemas/aderp/aderp.types';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import Button from 'ui/button';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import ADERPAssignSheet from 'ui/sheets/ADERPAssignSheet';
import ADERPRemarksSheet from 'ui/sheets/ADERPRemarksSheet';
import ADERPRequestInfoSheet from 'ui/sheets/ADERPRequestInfoSheet';
import Typography from 'ui/typography';
import { getEntityNameAndColor } from 'utils/getEntitiesColors';
import i18n from 'utils/i18n';

type IParamsType = {
  id: string;
  aderpData: string;
  navigatingFrom: 'dashboard' | 'inbox';
};
type ISendPayload = {
  sessionLang?: string;
  notificationId: string;
  fromUser: string;
  toUser?: string;
  empHrmsId: string;
  orgId: string;
};

type IPayload = {
  sessionLang?: string;
  notificationId: string;
  otpCode?: string;
  responder?: string;
  result: string;
  comments?: string;
  empHrmsId: string;
  orgId: string;
};

const DmtDetail = () => {
  const { top } = useSafeAreaInsets();
  const { id, aderpData, navigatingFrom } = useLocalSearchParams<IParamsType>();
  const [t] = useTranslation();

  const attachmentBottomSheetRef = useRef<BottomSheet>(null);
  const verifyOTPBottomSheetRef = useRef<BottomSheet>(null);
  const remarksBottomSheetRef = useRef<BottomSheet>(null);
  const assignBottomSheetRef = useRef<BottomSheet>(null);
  const requestMoreInfoBottomSheetRef = useRef<BottomSheet>(null);
  const [selectedAction, setSelectedAction] = useState<IADERPActions | null>(
    null
  );
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const aderpDataParsed = JSON.parse(
    aderpData as unknown as string
  ) as IADERPDetails;

  const { aderpUSer } = useAderpUser({
    empHrmsId: aderpDataParsed?.empHrmsId,
    orgId: aderpDataParsed?.orgId,
  });

  const { data: actions } = useQuery({
    queryKey: [
      'v1/aderp/getNtfcsActions',
      aderpDataParsed?.notificationId,
      aderpDataParsed?.empHrmsId,
      aderpDataParsed?.orgId,
    ],
    queryFn: async () =>
      axios.post(`/v1/aderp/getNtfcsActions`, {
        sessionLang: i18n.language === 'en' ? 'US' : 'AR',
        notificationId: aderpDataParsed?.notificationId,
        empHrmsId: aderpDataParsed?.empHrmsId,
        orgId: aderpDataParsed?.orgId,
      }),
    select: (res: AxiosApiResponse<IADERPActions[]>) => {
      return res.data?.result;
    },
    enabled: !!aderpDataParsed,
  });

  const { mutate: sendOTP, isPending: isSendOTPLoading } = useMutation({
    mutationKey: ['v1/aderp/getNtfcsOtp'],
    mutationFn: (body: ISendPayload) =>
      axios.post(`/v1/aderp/getNtfcsOtp`, body),
    onSuccess: (res: AxiosApiResponse<boolean>) => {
      if (res.data.status) {
        verifyOTPBottomSheetRef?.current?.snapToIndex(0);
        Toast.show(t('aderp.otpSentMessage'), {
          type: 'success',
        });
      } else {
        Toast.show(res?.data?.error?.message_En ?? '', {
          type: 'error',
        });
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data?.error.message_Ar);
    },
  });

  const { mutate: submitAction, isPending: isLoading } = useMutation({
    mutationKey: ['v1/aderp/ntfcRespond', selectedAction?.lookupCode],
    mutationFn: (body: IPayload) =>
      axios.post(
        `/v1/aderp/${
          selectedAction?.lookupCode === 'ANSWER' ? 'ntfcAnswer' : 'ntfcRespond'
        }`,
        body
      ),
    onSuccess: (res: AxiosApiResponse<boolean>) => {
      if (res.data.status) {
        remarksBottomSheetRef.current?.close();

        queryClient.invalidateQueries({
          queryKey: ['aderp/NtfcsList'],
        });
        queryClient.refetchQueries({
          queryKey: ['aderp/getNtfcsCount'],
        });

        router.back();
        Toast.show(t('toast.actionPerformedSuccessfully'), {
          type: 'success',
        });
      } else {
        Toast.show(res?.data?.error?.message_En ?? '', {
          type: 'error',
        });
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data?.error.message_Ar);
    },
  });

  const handleActionPress = (action: IADERPActions | null) => {
    if (!action) return;
    if (action.lookupCode === 'REASSIGN') {
      assignBottomSheetRef?.current?.expand();
      return;
    }
    if (action.lookupCode === 'MORE_INFO_REQUESTED') {
      requestMoreInfoBottomSheetRef?.current?.expand();
      return;
    }
    if (action.otpFlag === 'N') {
      remarksBottomSheetRef?.current?.expand();
    } else if (action.otpFlag === 'Y') {
      sendOTP({
        sessionLang: i18n.language === 'en' ? 'US' : 'AR',
        notificationId: aderpDataParsed?.notificationId,
        fromUser: aderpUSer?.userName as string,
        toUser: '',
        empHrmsId: aderpDataParsed?.empHrmsId,
        orgId: aderpDataParsed?.orgId,
      });
    }
  };

  return (
    <YStack f={1} pt={top + 5} bg='white'>
      <PrimaryHeader
        hasBackBtn
        title={t('inbox.details')}
        onPressBack={() => {
          if (navigatingFrom === 'dashboard') {
            router.back();
          } else {
            router.navigate({
              pathname: '/private/inbox',
              params: { activeTab: '2' },
            });
          }
        }}
      />

      <ScrollView
        nestedScrollEnabled
        contentContainerStyle={{ flexGrow: 1, px: '$16' }}
        showsVerticalScrollIndicator={false}
      >
        <YStack
          pt='$10'
          $lgMobiles={{
            pt: '$30',
          }}
          pb='$10'
        >
          <XStack w='100%'>
            {aderpDataParsed?.orgId &&
            getEntityNameAndColor(aderpDataParsed?.orgId) ? (
              <XStack
                px='$10'
                py='$5'
                br={6}
                ai='center'
                jc='center'
                bg={
                  getEntityNameAndColor(aderpDataParsed?.orgId)?.color ??
                  '#287DB3'
                }
              >
                <Typography size='$10' medium color='#fff'>
                  {getEntityNameAndColor(aderpDataParsed?.orgId)?.name}
                </Typography>
              </XStack>
            ) : null}
          </XStack>
          {/* <Typography
            size='$10'
            semiBold
            col={'#0BB645'}
            alignSelf='flex-end'
            textTransform='capitalize'
            bw='$1'
            px='$10'
            py='$5'
            br={'$6'}
            borderColor={'#0BB645'}
            bg={'#f5fff8'}
          >
            {aderpDataParsed?.status}
          </Typography> */}
          <YStack
            f={1}
            bg='#F8F8F8'
            br='$3'
            py='$14'
            px='$16'
            mt='$10'
            gap='$20'
          >
            <XStack ai='flex-start' gap='$10'>
              <XStack f={1} flexShrink={0} gap='$10'>
                <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                  <ADERPFileIconSVG />
                </Square>
                <YStack f={1}>
                  <Typography size='$12' col='#7D7D7D' mb='$2'>
                    {t('aderp.requestNum')}
                  </Typography>
                  <Typography size='$12' medium col='#000'>
                    {aderpDataParsed?.notificationId}
                  </Typography>
                </YStack>
              </XStack>
              {/* <XStack f={1} flexShrink={0} gap='$10'>
                <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                  <ChartIconSvg />
                </Square>
                <YStack f={1}>
                  <Typography size='$12' col='#7D7D7D' mb='$2'>
                    {t('aderp.priority')}
                  </Typography>
                  <Typography size='$12' medium col='#000'>
                    {aderpDataParsed?.priority}
                  </Typography>
                </YStack>
              </XStack> */}
            </XStack>
            <XStack ai='flex-start' gap='$10'>
              <XStack f={1} flexShrink={0} gap='$10'>
                <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                  <ADERPBookIconSVG />
                </Square>
                <YStack f={1}>
                  <Typography size='$12' col='#7D7D7D' mb='$2'>
                    {t('aderp.subject')}
                  </Typography>
                  <Typography size='$12' medium col='#000'>
                    {aderpDataParsed?.subject}
                  </Typography>
                </YStack>
              </XStack>
            </XStack>

            <XStack ai='flex-start' gap='$10'>
              <XStack f={1} flexShrink={0} gap='$10'>
                <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                  <UserCircleSvg />
                </Square>
                <YStack f={1}>
                  <Typography size='$12' col='#7D7D7D' mb='$2'>
                    {t('aderp.fromUser')}
                  </Typography>
                  <Typography size='$12' medium col='#000'>
                    {aderpDataParsed?.fromUser}
                  </Typography>
                </YStack>
              </XStack>
            </XStack>
            <XStack ai='flex-start' gap='$10'>
              <XStack f={1} flexShrink={0} gap='$10'>
                <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                  <UserCircleSvg />
                </Square>
                <YStack f={1}>
                  <Typography size='$12' col='#7D7D7D' mb='$2'>
                    {t('aderp.toUser')}
                  </Typography>
                  <Typography size='$12' medium col='#000'>
                    {aderpDataParsed?.toUser}
                  </Typography>
                </YStack>
              </XStack>
            </XStack>
          </YStack>
          <YStack
            f={1}
            bg='#F8F8F8'
            br='$3'
            px='$16'
            mt='$15'
            gap='$20'
            py='$14'
          >
            <XStack ai='center' gap='$10'>
              <XStack f={1} flexShrink={0} gap='$10'>
                <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                  <BookIconSVG />
                </Square>
                <YStack f={1}>
                  <Typography size='$12' col='#7D7D7D' mb='$2'>
                    {t('aderp.message')}
                  </Typography>
                  <Typography size='$12' medium col='#000'>
                    {aderpDataParsed?.displayName}
                  </Typography>
                </YStack>
              </XStack>
            </XStack>
          </YStack>
          <YStack
            f={1}
            bg='#F8F8F8'
            br='$3'
            px='$16'
            mt='$10'
            gap='$20'
            py='$14'
            onPress={() => {
              attachmentBottomSheetRef.current?.expand();
            }}
          >
            <XStack ai='center' gap='$10'>
              <XStack f={1} flexShrink={0} gap='$10'>
                <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                  <AttachedIconSvg />
                </Square>
                <YStack f={1}>
                  <Typography size='$12' col='#7D7D7D' mb='$2'>
                    {t('aderp.attachments')} (
                    {aderpDataParsed?.attachmentsCount})
                  </Typography>
                  <Typography
                    size='$14'
                    medium
                    col='#0085FF'
                    textDecorationLine='underline'
                  >
                    {t('aderp.clickHere')}
                  </Typography>
                </YStack>
              </XStack>
            </XStack>
          </YStack>
          {/* <YStack
            f={1}
            bg='#F8F8F8'
            br='$3'
            px='$16'
            mt='$10'
            gap='$20'
            py='$14'
            onPress={() => {
              linksBottomSheetRef.current?.expand();
            }}
          >
            <XStack ai='center' gap='$10'>
              <XStack f={1} flexShrink={0} gap='$10'>
                <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                  <LinkIconSVG />
                </Square>
                <YStack f={1}>
                  <Typography size='$12' col='#7D7D7D' mb='$2'>
                    {t('aderp.links')} ({linksCount}){' '}
                  </Typography>
                  <Typography
                    size='$14'
                    medium
                    col='#0085FF'
                    textDecorationLine='underline'
                  >
                    {t('aderp.clickHere')}
                  </Typography>
                </YStack>
              </XStack>
            </XStack>
          </YStack> */}
        </YStack>
        <Button
          variant='default'
          endIcon={DoubleRightArrowIconSVG}
          onPress={() => setOpen(true)}
        >
          {t('inbox.showMore')}
        </Button>
      </ScrollView>
      <YStack px='$16' mb='$37'>
        {actions &&
          actions?.map((action, idx) => {
            return (
              <Button
                key={action?.lookupCode + idx}
                variant={
                  ['OK', 'APPROVED', 'ANSWER'].includes(action?.lookupCode)
                    ? 'primary'
                    : ['MORE_INFO_REQUESTED', 'REASSIGN', 'REJECT'].includes(
                        action?.lookupCode
                      )
                    ? 'primaryBlue'
                    : action?.lookupCode === 'REJECTED'
                    ? 'danger'
                    : 'primary'
                }
                mt='$12'
                br='$8'
                px='$16'
                onPress={() => {
                  setSelectedAction(action);
                  handleActionPress(action);
                }}
                isLoading={
                  isSendOTPLoading &&
                  selectedAction?.lookupCode === action?.lookupCode
                }
              >
                <Typography textTransform='capitalize' col='white'>
                  {action?.meaning}
                </Typography>
              </Button>
            );
          })}
      </YStack>
      <ADERPAttachmentBottomSheet
        bottomSheetRef={attachmentBottomSheetRef}
        notificationId={+id}
        empHrmsId={aderpDataParsed?.empHrmsId}
        orgId={aderpDataParsed?.orgId}
      />

      {/* <ADERPLinkBottomSheet
        bottomSheetRef={linksBottomSheetRef}
        links={[aderpDataParsed?.url1, aderpDataParsed?.url2]}
      /> */}
      <OTPVerifySheet
        bottomSheetRef={verifyOTPBottomSheetRef}
        payload={{
          notificationId: aderpDataParsed?.notificationId,
          responder: aderpUSer?.userName as string,
          result: selectedAction?.lookupCode ?? '',
          empHrmsId: aderpDataParsed?.empHrmsId,
          orgId: aderpDataParsed?.orgId,
        }}
      />
      <ADERPRemarksSheet
        handleSubmit={remarks => {
          let payload: Partial<IPayload> = {};
          if (selectedAction?.lookupCode === 'ANSWER') {
            payload = {
              sessionLang: i18n.language === 'en' ? 'US' : 'AR',
              notificationId: aderpDataParsed?.notificationId,
              comments: selectedAction?.lookupCode ?? '',
              empHrmsId: aderpDataParsed?.empHrmsId,
              orgId: aderpDataParsed?.orgId,
            };
          } else {
            payload = {
              sessionLang: i18n.language === 'en' ? 'US' : 'AR',
              comments: remarks,
              notificationId: aderpDataParsed?.notificationId,
              responder: aderpUSer?.userName,
              result: selectedAction?.lookupCode ?? '',
              empHrmsId: aderpDataParsed?.empHrmsId,
              orgId: aderpDataParsed?.orgId,
            };
          }
          submitAction(payload as IPayload);
        }}
        bottomSheetRef={remarksBottomSheetRef}
        isLoading={isLoading}
      />
      <ADERPAssignSheet
        bottomSheetRef={assignBottomSheetRef}
        isLoading={isLoading}
        notificationId={aderpDataParsed?.notificationId}
        empHrmsId={aderpDataParsed?.empHrmsId}
        orgId={aderpDataParsed?.orgId}
      />
      <ADERPRequestInfoSheet
        bottomSheetRef={requestMoreInfoBottomSheetRef}
        isLoading={isLoading}
        notificationId={aderpDataParsed?.notificationId}
        empHrmsId={aderpDataParsed?.empHrmsId}
        orgId={aderpDataParsed?.orgId}
      />
      <ADERPWebView
        open={open}
        handleClose={() => {
          setOpen(false);
        }}
        url={aderpDataParsed?.url1}
        empHrmsId={aderpDataParsed?.empHrmsId}
        orgId={aderpDataParsed?.orgId}
      />
    </YStack>
  );
};

export default DmtDetail;
