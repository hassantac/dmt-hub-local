import { ChevronRightIconSvg } from 'assets/icons';
import { FC } from 'react';
import { XStack, XStackProps, YStack } from 'tamagui';
import { ILinksListType } from 'types & schemas/links.types';
import AvatarImage from 'ui/general/AvatarImage';
import * as Linking from 'expo-linking';
import Typography, { TypographyText } from 'ui/typography';
import i18n from 'utils/i18n';

interface IPropsType {
  ContainerProps?: XStackProps;
  linkData: ILinksListType;
}

const SingleLinkItem: FC<IPropsType> = ({ ContainerProps = {}, linkData }) => {
  return (
    <XStack
      bw='$1'
      boc='#EDEDED'
      br='$3'
      p='$14'
      ai='center'
      jc='space-between'
      gap='$14'
      mb='$16'
      onPress={() => Linking.openURL(linkData?.url)}
      {...ContainerProps}
    >
      <XStack f={1} ai='center' gap='$10'>
        <AvatarImage
          size='$60'
          docId={linkData?.icon?.externalDocumentId ?? ''}
          uri={require('assets/images/link-placeholder.png')}
        />
        <YStack f={1}>
          <Typography size='$16' semiBold mb='$4'>
            {i18n.language === 'ar' ? linkData.title : linkData.titleEn}
          </Typography>
          <TypographyText fontSize='$12' numberOfLines={1}>
            {linkData?.url}
          </TypographyText>
        </YStack>
      </XStack>
      <ChevronRightIconSvg />
    </XStack>
  );
};

export default SingleLinkItem;
