import { Circle, XStack, YStack } from 'tamagui';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { FC, RefObject } from 'react';
import {
  AddDateIcon,
  CheckDateIcon,
  InfoIconSVG,
  XCloseIconSvg,
} from 'assets/icons';
import Typography from 'ui/typography';
import { Portal } from '@gorhom/portal';
import { ScrollView } from 'react-native-gesture-handler';
import { useTranslation } from 'react-i18next';
import { getNameColorSync } from 'utils/getNameInitials';
import dMoment from 'utils/dMoment.utils';
import { ICmsInboxType } from 'types & schemas/cms/cms.types';
import IconButton from 'ui/general/IconButton';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
  inboxItem: ICmsInboxType;
};

const CmsInfoBottomSheet: FC<IPropsType> = ({ bottomSheetRef, inboxItem }) => {
  const [t] = useTranslation();

  const { initials, color } = getNameColorSync(inboxItem?.fromUser);
  return (
    <>
      <Portal>
        <BottomSheet
          handleIndicatorStyle={{ width: 100 }}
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
          snapPoints={[450]}
          enablePanDownToClose
        >
          <YStack f={1} pt='$16'>
            <YStack gap='$20' px='$16'>
              <XStack gap='$20' ai='center' jc='space-between'>
                <XStack ai='center' gap='$6'>
                  <InfoIconSVG />
                  <Typography size={14} color={'#000000'} medium>
                    {t('home.info')}
                  </Typography>
                </XStack>
                <IconButton
                  icon={XCloseIconSvg}
                  onPress={() => {
                    bottomSheetRef.current?.close();
                  }}
                />
              </XStack>
              <XStack
                ai={'center'}
                jc={'space-between'}
                alignItems='flex-start'
              >
                <Typography size={16} w={'70%'} color={'#171717'} medium>
                  {inboxItem?.subject ?? ''}
                </Typography>
                <YStack
                  px='$10'
                  py='$3'
                  bw='$1'
                  br={6}
                  borderColor='#CB7A00'
                  bg={'#FFFBF0'}
                >
                  <Typography size='$10' col='#CB7A00' semiBold>
                    {inboxItem?.purpose ?? ''}
                  </Typography>
                </YStack>
              </XStack>
            </YStack>
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 }}
              showsVerticalScrollIndicator={false}
            >
              <YStack f={1}>
                <XStack gap={'$12'} ai={'center'} py='$20' px='$16'>
                  <Circle size='$45' bg={color}>
                    <Typography size='$16' semiBold col='white'>
                      {initials}
                    </Typography>
                  </Circle>
                  <YStack gap={'$2'}>
                    <Typography size='$14' color={'black'} medium>
                      {inboxItem?.fromUser ?? ''}
                    </Typography>
                    <Typography size='$12' color={'#808080'}>
                      {inboxItem?.referenceNumber ?? ''}
                    </Typography>
                  </YStack>
                </XStack>
                <XStack
                  justifyContent='space-between'
                  pt='$5'
                  px='$16'
                  ai={'flex-start'}
                >
                  <XStack f={1} gap={'$10'} ai={'center'}>
                    <AddDateIcon />
                    <YStack gap={'$1'}>
                      <Typography
                        size={'$14'}
                        fontWeight={400}
                        ai={'center'}
                        color={'#7D7D7D'}
                      >
                        {t('home.transferDate')}
                      </Typography>
                      <Typography size={'$14'} medium col={'#000000'}>
                        {inboxItem?.modifiedDate
                          ? dMoment(
                              inboxItem?.modifiedDate,
                              'YYYY-MM-DD'
                            ).format('DD MMM YYYY')
                          : '-- -- --'}
                      </Typography>
                    </YStack>
                  </XStack>
                  <XStack f={1} gap={'$10'} ai={'center'} px='$16'>
                    <CheckDateIcon />
                    <YStack gap={'$1'}>
                      <Typography
                        size={'$14'}
                        fontWeight={400}
                        ai={'center'}
                        color={'#7D7D7D'}
                      >
                        {t('home.dueDate')}
                      </Typography>
                      <Typography size={'$14'} medium col={'#000000'}>
                        {inboxItem?.dueDate
                          ? dMoment(inboxItem?.dueDate, 'YYYY-MM-DD').format(
                              'DD MMM YYYY'
                            )
                          : '-- -- --'}
                      </Typography>
                    </YStack>
                  </XStack>
                </XStack>
                <XStack
                  jc={'space-between'}
                  bg={'#FBFBFB'}
                  my='$20'
                  py='$16'
                  px='$16'
                  ai={'flex-start'}
                >
                  <YStack f={1} gap={'$4'}>
                    <Typography
                      size={'$14'}
                      semiBold
                      ai={'center'}
                      color={'#000000'}
                    >
                      {t('home.from')}
                    </Typography>
                    <Typography size={'$14'} col={'#000000'}>
                      {inboxItem?.fromUser ?? ''}
                    </Typography>
                  </YStack>
                  <YStack f={1} gap={'$4'}>
                    <Typography
                      size={'$14'}
                      semiBold
                      ai={'center'}
                      color={'#000000'}
                    >
                      {t('home.to')}
                    </Typography>
                    <Typography size={'$14'} col={'#000000'}>
                      {inboxItem?.sentTo ?? ''}
                    </Typography>
                  </YStack>
                </XStack>

                <YStack px='$16' pt='$16' gap={'$6'} pb='$10' ai={'flex-start'}>
                  <Typography size={'$14'} col={'#000000'} semiBold>
                    {t('home.transferNotes')}
                  </Typography>
                  <Typography size={'$14'} col={'#000000'}>
                    {inboxItem?.transferInstruction ?? ''}
                  </Typography>
                </YStack>
              </YStack>
            </ScrollView>
          </YStack>
        </BottomSheet>
      </Portal>
    </>
  );
};

export default CmsInfoBottomSheet;
