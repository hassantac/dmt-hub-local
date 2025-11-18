import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { DeletePostIcon } from 'assets/icons';
import { FC, RefObject } from 'react';
import { Keyboard } from 'react-native';
import { XStack, YStack } from 'tamagui';
import Typography from 'ui/typography';

import { Portal } from '@gorhom/portal';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

type IPropsType = {
  hiveId: number | null;
  bottomSheetRef: RefObject<BottomSheet>;
};

const DeleteHiveSheet: FC<IPropsType> = ({ bottomSheetRef, hiveId }) => {
  const queryClient = useQueryClient();
  const [t] = useTranslation();

  const { mutate: deleteHive, isPending: isLoading } = useMutation({
    mutationKey: ['hive/delete'],

    mutationFn: () => axios.post(`/v1/hive/delete?hiveId=${hiveId}`),
    onSuccess: (res: AxiosApiResponse<boolean>) => {
      if (res.data.status) {
        queryClient.invalidateQueries({
          queryKey: ['hive/post/list'],
        });

        bottomSheetRef?.current?.close();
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
          snapPoints={[120]}
          enablePanDownToClose
        >
          <YStack f={1} p='$16'>
            <XStack
              bw='$1'
              jc={'flex-start'}
              ai={'center'}
              borderColor={'#ced4da'}
              borderRadius={'$4'}
              py={'$17'}
              px={'$14'}
              gap={'$10'}
              onPress={() => {
                deleteHive();
              }}
            >
              <DeletePostIcon />
              <Typography col={'#e52323'} size={'$14'} bold>
                {t('hive.deletePost')}
              </Typography>
              {isLoading && <DefaultSpinner color='#e52323' size={20} />}
            </XStack>
          </YStack>
        </BottomSheet>
      </Portal>
    </>
  );
};

export default DeleteHiveSheet;
