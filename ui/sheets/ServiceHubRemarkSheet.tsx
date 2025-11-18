import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import { Portal } from '@gorhom/portal';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AddNewTaskIconSVG } from 'assets/icons';
import axios from 'axios';
import { FC, RefObject, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard } from 'react-native';
import { Toast } from 'react-native-toast-notifications';
import { XStack, YStack } from 'tamagui';
import { AxiosErrorResponse } from 'types & schemas/common.types';
import Button from 'ui/button';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';

type IPropsType = {
  approvalId: string;
  actionType: 'approved' | 'rejected';
  onSuccess: VoidFunction;
  bottomSheetRef: RefObject<BottomSheet>;
};

const ServiceHubRemarkSheet: FC<IPropsType> = ({
  bottomSheetRef,
  approvalId,
  actionType,
  onSuccess,
}) => {
  const queryClient = useQueryClient();
  const [t] = useTranslation();

  const [remarks, setRemarks] = useState('');

  const { mutate: reviewRequest, isPending: isLoading } = useMutation({
    mutationKey: ['onehub/ticket/approveOrReject'],
    mutationFn: (body: { remarks: string }) =>
      axios.get(
        `/v1/onehub/ticket/approveOrReject?approvalSysId=${approvalId}&state=${actionType}&comment=${body?.remarks}`
      ),
    onSuccess: () => {
      setRemarks('');

      queryClient.invalidateQueries({
        queryKey: ['onehub/approver/ticket/list'],
      });

      queryClient.refetchQueries({
        queryKey: ['/onehub/approver/ticket/counts'],
      });

      onSuccess();
      if (actionType === 'approved') {
        Toast.show(t('toast.requestApprovedSuccessfully'), {
          type: 'success',
        });
      } else {
        Toast.show(t('toast.requestRejectedSuccessfully'), {
          type: 'success',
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

export default ServiceHubRemarkSheet;
