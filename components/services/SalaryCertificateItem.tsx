import { RequestIconSvg } from 'assets/icons';
import { router } from 'expo-router';
import moment from 'moment';
import { FC } from 'react';
import { XStack, XStackProps, YStack } from 'tamagui';
import { ISalaryCertificateItemType } from 'types & schemas/salaryCertificate/salaryCertificate.types';
import Typography from 'ui/typography';

interface IPropsType {
  ContainerProps?: XStackProps;
  letterDetails: ISalaryCertificateItemType;
}

const SalaryCertificateItem: FC<IPropsType> = ({
  ContainerProps = {},
  letterDetails,
}) => {
  return (
    <XStack
      pb='$16'
      pt='$8'
      gap='$12'
      bbw='$1'
      boc='#EEEEEE'
      {...ContainerProps}
      onPress={() => {
        router.navigate({
          pathname: `/private/services/salaryCertificate/requestDetails/${letterDetails?.documentsOfRecordId}`,
          params: {
            letterData: JSON.stringify(letterDetails),
          },
        });
      }}
    >
      <XStack p='$8' bg='#F7F7F7' w='$48' h='$48'>
        <RequestIconSvg />
      </XStack>
      <YStack f={1} gap='$2' jc='center'>
        <Typography size='$14' medium col='#000'>
          {letterDetails?.documentType}
        </Typography>
        <Typography size='$12' col='#808080'>
          {`${letterDetails?.category} - ${moment(
            letterDetails?.lastUpdateDate
          ).format('DD MMM YYYY')}`}
        </Typography>
      </YStack>
    </XStack>
  );
};

export default SalaryCertificateItem;
