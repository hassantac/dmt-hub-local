import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { SalarySuccessIconSvg } from 'assets/icons';
import { FC, RefObject } from 'react';
import { YStack } from 'tamagui';
import Typography from 'ui/typography';

import { Portal } from '@gorhom/portal';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import Button from 'ui/button';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ISalaryLetterAttachmentType } from 'types & schemas/salaryCertificate/salaryCertificate.types';
import useFusionLetterDownload from 'hooks/useFusionLetterDownload';

type IPropsType = {
  docId: number | null;
  bottomSheetRef: RefObject<BottomSheet>;
  closeSheet: VoidFunction;
};

const SalaryCertificateDownloadSheet: FC<IPropsType> = ({
  bottomSheetRef,
  docId,
  closeSheet,
}) => {
  const [t] = useTranslation();
  const { mutate, isPending } = useFusionLetterDownload(() => {
    bottomSheetRef.current?.close();
    closeSheet();
  });

  const { data: attachment, isLoading } = useQuery({
    queryKey: ['oracle-fusion/salary/letters/attachment', docId],
    queryFn: async () =>
      axios.get(
        `/v1/oracle-fusion/salary/letters/attachment?documentRecordId=${docId}`
      ),
    select: (res: AxiosApiResponse<ISalaryLetterAttachmentType[]>) => {
      return res.data.result?.length ? res.data.result[0] : null;
    },
    enabled: !!docId,
  });

  return (
    <>
      <Portal>
        <BottomSheet
          handleIndicatorStyle={{ width: 100, backgroundColor: '#E3E3E3' }}
          backdropComponent={dropProps => (
            <BottomSheetBackdrop
              {...dropProps}
              appearsOnIndex={0}
              disappearsOnIndex={-1}
            />
          )}
          index={-1}
          containerStyle={{
            borderRadius: 0,
          }}
          ref={bottomSheetRef}
          snapPoints={[274]}
        >
          <YStack f={1} p='$26' gap='$16' ai='center'>
            <SalarySuccessIconSvg />
            <YStack gap='$4' ai='center'>
              <Typography size='$18' semiBold col='#000' ta='center'>
                {t('services.successSubmission')}
              </Typography>
              <Typography size='$14' col='#323232' ta='center'>
                {t('services.clickHereToDownload')}
              </Typography>
            </YStack>
            <Button
              fullWidth
              isLoading={isPending}
              disabled={isLoading}
              onPress={() => {
                mutate({
                  attachmentId: attachment?.attachmentId as number,
                  documentRecordId: docId as number,
                  docType: attachment?.contentType as string,
                });
              }}
            >
              {t('inbox.download')}
            </Button>
          </YStack>
        </BottomSheet>
      </Portal>
    </>
  );
};

export default SalaryCertificateDownloadSheet;
