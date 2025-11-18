import { XStack, YStack } from 'tamagui';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import { FC, RefObject, useState } from 'react';
import { AddNewTaskIconSVG } from 'assets/icons';
import Typography from 'ui/typography';
import Button from 'ui/button';
import { Keyboard } from 'react-native';

import { Portal } from '@gorhom/portal';
import { Toast } from 'react-native-toast-notifications';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { useTranslation } from 'react-i18next';
import i18n from 'utils/i18n';
import { DmtInboxActionType } from 'types & schemas/inbox/inbox.types';
import { find, groupBy } from 'lodash';
import { dmtInboxActionArrayWithColor } from 'components/inbox/DmtInboxRequestHistory';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';

type IHearingItem = {
  requestId: number;
  hearingId?: number;
};

type IPropsType = {
  selectedItems: Array<IHearingItem>;
  actionData: DmtInboxActionType | null;
  onSuccess: VoidFunction;
  bottomSheetRef: RefObject<BottomSheet>;
};

const HearingInboxRemarksSheet: FC<IPropsType> = ({
  selectedItems = [],
  bottomSheetRef,
  onSuccess,
  actionData,
}) => {
  const queryClient = useQueryClient();
  const [t] = useTranslation();

  const [remarks, setRemarks] = useState('');

  const action =
    i18n.language === 'ar'
      ? actionData?.actionNameAr
      : actionData?.actionNameEn;

  const actionId = actionData?.actionId as number;

  const transformHearingData = (input: IHearingItem[]) => {
    const grouped = groupBy(input, 'hearingId');
    return Object.entries(grouped).map(([hearingId, items]) => ({
      hearingId: parseInt(hearingId),
      requestIds: items.map(item => item.requestId),
    }));
  };

  const { mutate: reviewRequest, isPending: isLoading } = useMutation({
    mutationKey: ['hearing-inbox/vote/performAction'],
    mutationFn: (body: { remarks: string }) =>
      axios.post(`/v1/hearing-inbox/vote/performAction`, {
        actionId: actionId,
        votingInfos: transformHearingData(selectedItems),
        remarks: body?.remarks ?? '',
      }),
    onSuccess: (res: AxiosApiResponse<boolean>) => {
      if (res.data.status) {
        setRemarks('');
        queryClient.invalidateQueries({
          queryKey: ['hearing-inbox/vote/list'],
        });
        queryClient.invalidateQueries({
          queryKey: ['hearing-inbox/vote/count'],
        });
        onSuccess();
        Toast.show(
          `${t('inbox.action')} (${action}) ${t(
            'inbox.performedSuccessfully'
          )}`,
          {
            type: 'success',
          }
        );
      } else {
        const result = res?.data?.result;
        const error =
          typeof result === 'string'
            ? result
            : res?.data?.error?.message_En ?? '';
        if (error?.toLowerCase().includes('not exist')) {
          queryClient.invalidateQueries({
            queryKey: ['hearing-inbox/vote/list'],
          });
          queryClient.invalidateQueries({
            queryKey: ['hearing-inbox/vote/count'],
          });
          onSuccess();
        }
        Toast.show(error, {
          type: 'error',
        });
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data?.error.message_Ar);
    },
  });

  return (
    <>
      <Portal>
        <BottomSheet
          keyboardBlurBehavior='restore'
          handleIndicatorStyle={{ width: 100, backgroundColor: '#E3E3E3' }}
          backdropComponent={dropProps => (
            <BottomSheetBackdrop
              {...dropProps}
              appearsOnIndex={0}
              disappearsOnIndex={-1}
              onPress={() => requestAnimationFrame(() => Keyboard.dismiss())}
            />
          )}
          index={-1}
          containerStyle={{
            borderRadius: 0,
          }}
          ref={bottomSheetRef}
          snapPoints={[200]}
          enablePanDownToClose
        >
          <YStack f={1} p='$16'>
            <XStack ai='center'>
              <AddNewTaskIconSVG />
              <Typography marginStart='$6' size='$14' medium>
                {t('home.enterRemarks')}
              </Typography>
            </XStack>

            <XStack mt='$16' mb='$20'>
              <BottomSheetTextInput
                textAlign={i18n.language === 'ar' ? 'right' : 'left'}
                style={{ width: '100%' }}
                placeholder={t('common.writeHere')}
                value={remarks}
                onChangeText={setRemarks}
              />
            </XStack>
            <Button
              onPress={() => {
                reviewRequest({ remarks: remarks });
                Keyboard.dismiss();
              }}
              labelProps={{
                size: '$16',
                medium: true,
                color: actionData?.actionType === 'Close' ? '#000' : '#fff',
              }}
              backgroundColor={
                find(dmtInboxActionArrayWithColor, {
                  action: actionData?.actionType,
                })?.mainColor ?? 'transparent'
              }
              mb='$16'
              isLoading={isLoading}
            >
              <LanguageContentSwitcher
                titleAr={actionData?.actionNameAr}
                titleEn={actionData?.actionNameEn}
              />
            </Button>
          </YStack>
        </BottomSheet>
      </Portal>
    </>
  );
};

export default HearingInboxRemarksSheet;
