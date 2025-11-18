import { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import BottomSheet from '@gorhom/bottom-sheet/';
import {
  BusinessCardIconSvg,
  EmailIconSvg,
  EntityIconSvg,
  JobTitleIconSvg,
  MobileIconSvg,
  ShareIconSvg,
} from 'assets/icons';
import { FC, RefObject, useMemo, useRef } from 'react';
import useGlobalState from 'states/global.state';
import { Image, Portal, XStack, YStack } from 'tamagui';
import AvatarImage from 'ui/general/AvatarImage';
import Typography from 'ui/typography';
import ShareQrCodeSheet from 'ui/sheets/ShareQrCodeSheet';
import { useTranslation } from 'react-i18next';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
};

const BusinessCardSheet: FC<IPropsType> = ({ bottomSheetRef }) => {
  const { user } = useGlobalState();
  const shareBottomSheetRef = useRef<BottomSheet>(null);

  const qrCodeUri = `data:image/png;base64,${user?.qrCode}`;
  const [t] = useTranslation();

  const infoList = useMemo(
    () => [
      {
        id: user?.id.toString(),
        label: t('home.name'),
        value: user?.nameEn,
        icon: (
          <YStack>
            <AvatarImage
              size='$32'
              docId={user?.profileImage?.externalDocumentId}
            />
          </YStack>
        ),
      },
      {
        id: '1',
        label: t('home.entity'),
        value: user?.organization?.orgNameEn,
        icon: <EntityIconSvg />,
      },
      {
        id: '3',
        label: t('home.jobTitle'),
        value: user?.title,
        icon: <JobTitleIconSvg />,
      },
      {
        id: '4',
        label: t('common.email'),
        value: user?.email,
        icon: <EmailIconSvg />,
      },
      {
        id: '5',
        label: t('home.mobileNumber'),
        value: user?.mobile,
        icon: <MobileIconSvg />,
      },
    ],
    []
  );

  return (
    <>
      <Portal zi='$1'>
        <BottomSheet
          handleIndicatorStyle={{
            width: 100,
            height: 4,
            backgroundColor: '#E3E3E3',
          }}
          enableContentPanningGesture={false}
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
          snapPoints={[545]}
          enablePanDownToClose={true}
        >
          <YStack px='$16' pt='$10' f={1}>
            <XStack ai='center' jc='space-between' gap='$10'>
              <XStack ai='center' gap='$10'>
                <BusinessCardIconSvg />
                <Typography size='$16' semiBold>
                  {t('home.businessCard')}
                </Typography>
              </XStack>
              <XStack onPress={() => shareBottomSheetRef.current?.expand()}>
                <ShareIconSvg />
              </XStack>
            </XStack>
            <YStack flexGrow={1} mt='$25'>
              <XStack ai='center' jc='center' mb='$30'>
                <Image
                  source={{ uri: qrCodeUri }}
                  w='$120'
                  h='$120'
                  borderWidth='$4'
                  borderColor='#EBF0F0'
                  borderRadius='$1'
                />
              </XStack>
              {infoList.map(val => (
                <XStack key={val.id} ai='center' gap='$12' mb='$16'>
                  {val.icon}
                  <YStack f={1} ai={'flex-start'}>
                    <Typography size='$14' col='#797979' mb='$4'>
                      {val.label}
                    </Typography>
                    <Typography
                      size='$13'
                      $lgMobiles={{ fontSize: '$14' }}
                      medium
                    >
                      {val.value}
                    </Typography>
                  </YStack>
                </XStack>
              ))}
            </YStack>
          </YStack>
        </BottomSheet>
      </Portal>
      <ShareQrCodeSheet bottomSheetRef={shareBottomSheetRef} />
    </>
  );
};

export default BusinessCardSheet;
