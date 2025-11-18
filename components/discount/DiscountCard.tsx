import { DiscountAttachmentIconSvg } from 'assets/icons';
import { router } from 'expo-router';
import { FC } from 'react';
import { XStack, XStackProps, YStack } from 'tamagui';
import { IDiscountType } from 'types & schemas/discount.types';
import AvatarImage from 'ui/general/AvatarImage';
import Typography from 'ui/typography';

interface IPropsType {
  ContainerProps?: XStackProps;
  discountDetails: IDiscountType;
}
const DiscountCard: FC<IPropsType> = ({ discountDetails }) => {
  return (
    <XStack
      bw='$1'
      boc='#EDEDED'
      br={12}
      p='$14'
      ai='flex-start'
      gap='$11'
      onPress={() => {
        router.navigate(
          `/private/discount/discount-details/${discountDetails.id}`
        );
      }}
      mb='$16'
    >
      <AvatarImage
        size='$74'
        docId={discountDetails?.icon?.externalDocumentId ?? ''}
        uri={require('assets/images/discount-placeholder.png')}
      />
      <YStack f={1}>
        <XStack gap='$7' mb='$6'>
          <Typography size='$16' semiBold f={1}>
            {discountDetails?.category?.valueEn}
          </Typography>
          <XStack
            ai='center'
            jc='center'
            bg='$primary'
            px='$10'
            py='$2'
            br='$2'
          >
            <Typography size='$12' col='white' semiBold>
              {discountDetails?.discount}%
            </Typography>
          </XStack>
        </XStack>
        <Typography size='$14' mb='$8'>
          {discountDetails.company}
        </Typography>
        <Typography size='$14' mb='$14'>
          {discountDetails?.contactNo}
        </Typography>
        <XStack
          gap='$2'
          px='$10'
          py='$7'
          bg='#FFE0E0'
          w='$45'
          borderRadius={8}
          jc='center'
          ai='center'
        >
          <Typography size='$14' semiBold col='#E52323'>
            {discountDetails.documents?.length}
          </Typography>
          <DiscountAttachmentIconSvg />
        </XStack>
      </YStack>
    </XStack>
  );
};

export default DiscountCard;
