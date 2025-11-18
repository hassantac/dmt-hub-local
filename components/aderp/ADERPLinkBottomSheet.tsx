import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal } from '@gorhom/portal';
import { PinIcon } from 'assets/icons';
import { FC, Fragment, RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { Separator, XStack, YStack } from 'tamagui';
import Typography from 'ui/typography';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
  links: string[];
};

const ADERPLinkBottomSheet: FC<IPropsType> = ({ bottomSheetRef, links }) => {
  const [t] = useTranslation();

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
          snapPoints={[330]}
          enablePanDownToClose
        >
          <YStack f={1}>
            <YStack p='$16' gap='$12' ai={'flex-start'}>
              <XStack ai={'center'} gap='$12'>
                <PinIcon />
                <Typography size={14} color={'#000000'} medium>
                  {t('aderp.links')}
                </Typography>
              </XStack>
            </YStack>
            <YStack f={1}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                style={{ flex: 1 }}
              >
                {links?.length > 0 ? (
                  links?.map((val, idx) => (
                    <Fragment key={idx}>
                      <XStack
                        ai={'center'}
                        justifyContent={'space-between'}
                        px='$16'
                        pt='$16'
                        gap='$8'
                        onPress={() => Linking.openURL(val)}
                      >
                        <XStack f={1} ai={'center'} gap={'$12'}>
                          <Typography
                            f={1}
                            size={16}
                            color={'#3484E7'}
                            numberOfLines={1}
                          >
                            {val}
                          </Typography>
                        </XStack>
                      </XStack>
                      <Separator borderColor={'#EFEFEF'} pt='$13' />
                    </Fragment>
                  ))
                ) : (
                  <Typography col={'black'}>No Attachments Found</Typography>
                )}
              </ScrollView>
            </YStack>
          </YStack>
        </BottomSheet>
      </Portal>
    </>
  );
};

export default ADERPLinkBottomSheet;
