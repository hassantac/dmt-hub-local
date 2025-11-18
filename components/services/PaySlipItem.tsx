import {
  DmtInboxFilePreviewIconSvg,
  DownloadSmIconSvg,
  RequestIconSvg,
} from 'assets/icons';
import { router } from 'expo-router';
import usePaySlipDownload from 'hooks/usePaySlipDownload';
import moment from 'moment';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { Circle, XStack, XStackProps, YStack } from 'tamagui';
import { IPaySlipItemType } from 'types & schemas/paySlip/paySlip.types';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';

interface IPropsType {
  ContainerProps?: XStackProps;
  paySlipDetails: IPaySlipItemType;
}

const PaySlipItem: FC<IPropsType> = ({
  ContainerProps = {},
  paySlipDetails,
}) => {
  const [t] = useTranslation();
  const { mutate: downloadPaySlip, isPending: isLoading } =
    usePaySlipDownload();
  return (
    <XStack
      pb='$16'
      pt='$8'
      gap='$12'
      bbw='$1'
      boc='#EEEEEE'
      {...ContainerProps}
    >
      <XStack p='$8' bg='#F7F7F7' w='$48' h='$48'>
        <RequestIconSvg />
      </XStack>
      <YStack f={1} gap='$2' jc='center'>
        <Typography size='$14' medium col='#000'>
          {`${t('services.paySlip')} - ${
            paySlipDetails?.paymentDate
              ? moment(paySlipDetails?.paymentDate).format('DD MMM YYYY')
              : ''
          }`}
        </Typography>
        <Typography size='$12' col='#595959'>
          {`${paySlipDetails?.amount} ${paySlipDetails?.currencyCode}`}
        </Typography>
      </YStack>
      <Circle
        size='$30'
        bg='#F7F7F7'
        disabled={isLoading}
        onPress={() =>
          router.navigate(
            `/private/services/paySlip/preview/${paySlipDetails?.documentsOfRecordId}`
          )
        }
      >
        <DmtInboxFilePreviewIconSvg />
      </Circle>
      <Circle
        size='$30'
        bg='#F7F7F7'
        disabled={isLoading}
        onPress={() =>
          downloadPaySlip({
            documentRecordId: Number(paySlipDetails?.documentsOfRecordId),
          })
        }
      >
        {isLoading ? (
          <DefaultSpinner size={20} />
        ) : (
          <DownloadSmIconSvg color='#00A2A0' />
        )}
      </Circle>
    </XStack>
  );
};

export default PaySlipItem;
