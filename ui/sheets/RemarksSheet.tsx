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
import useGetTaUser from 'hooks/useGetTAUser';
import axios from 'axios';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { useTranslation } from 'react-i18next';
import i18n from 'utils/i18n';

type IPropsType = {
  requestItems: Array<{
    requestId: number;
    serviceType: string;
  }>;

  actionType: 'Approve' | 'Reject';
  onSuccess: VoidFunction;
  bottomSheetRef: RefObject<BottomSheet>;
};

const RemarksSheet: FC<IPropsType> = ({
  requestItems,
  bottomSheetRef,
  actionType,
  onSuccess,
}) => {
  const queryClient = useQueryClient();
  const { taUser } = useGetTaUser();
  const [t] = useTranslation();

  const [remarks, setRemarks] = useState('');

  const { mutate: reviewRequest, isPending: isLoading } = useMutation({
    mutationKey: ['ta/reviewRequest'],
    mutationFn: (body: { remarks: string }) =>
      axios.post(`/v1/ta/reviewMultipleRequest`, {
        actionType: actionType,
        remarks: body?.remarks,
        requests: requestItems,
        taEmployeeId: taUser?.taEmployeeId,
        taUserId: taUser?.id,
      }),
    onSuccess: (res: AxiosApiResponse<boolean>) => {
      if (res.data.status) {
        setRemarks('');
        queryClient.invalidateQueries({
          queryKey: ['ta/user/fetchViolationList'],
        });
        queryClient.invalidateQueries({
          queryKey: ['ta/inbox', taUser?.taEmployeeId],
        });
        queryClient.refetchQueries({
          queryKey: ['ta/inbox/count', taUser?.taEmployeeId],
        });
        onSuccess();
        if (actionType === 'Approve') {
          Toast.show(t('toast.requestApprovedSuccessfully'), {
            type: 'success',
          });
        } else {
          Toast.show(t('toast.requestRejectedSuccessfully'), {
            type: 'success',
          });
        }
      } else {
        const result = res?.data?.result;
        const error =
          typeof result === 'string'
            ? result
            : res?.data?.error?.message_En ?? '';
        if (error?.toLowerCase().includes('not exist')) {
          queryClient.invalidateQueries({
            queryKey: ['ta/inbox', taUser?.taEmployeeId],
          });
          queryClient.refetchQueries({
            queryKey: ['ta/inbox/count', taUser?.taEmployeeId],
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
          snapPoints={[180]}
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
              mb='$16'
              size='large'
              isLoading={isLoading}
              onPress={() => {
                reviewRequest({ remarks: remarks });
                Keyboard.dismiss();
              }}
            >
              {t('common.submit')}
            </Button>
          </YStack>
        </BottomSheet>
      </Portal>
    </>
  );
};

export default RemarksSheet;
