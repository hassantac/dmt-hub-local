import { FC, RefObject } from 'react';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal, YStack } from 'tamagui';
import Typography from 'ui/typography';
import { router } from 'expo-router';
import { SuccessIconSvg } from 'assets/icons';
import Button from 'ui/button';
import { useTranslation } from 'react-i18next';
import { InteractionManager } from 'react-native';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
};

const RasedSuccessSheet: FC<IPropsType> = ({ bottomSheetRef }) => {
  const [t] = useTranslation();
  return (
    <Portal>
      <BottomSheet
        enableContentPanningGesture={false}
        handleIndicatorStyle={{
          width: 100,
          height: 4,
          backgroundColor: '#E3E3E3',
        }}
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
        snapPoints={[270]}
        enablePanDownToClose={false}
        onChange={idx => {
          if (idx < 0) {
            InteractionManager.runAfterInteractions(() => {
              router.back();
            });
          }
        }}
      >
        <YStack f={1} bg={'white'}>
          <YStack f={1} pt='$14' ai={'center'}>
            <SuccessIconSvg />
            <YStack jc={'center'} ai={'center'} pt='$15' gap={'$10'}>
              <Typography size={'$18'} color={'#000000'} semiBold>
                {t('hive.success')}
              </Typography>
              <YStack w={'75%'} pb={'$5'}>
                <Typography ta='center' size={'$14'} lineHeight={'$18'}>
                  {t('hive.rasedSuccess')}
                </Typography>
              </YStack>
              <Button
                w={'$230'}
                onPress={() => bottomSheetRef?.current?.close()}
              >
                {t('hive.backToHome')}
              </Button>
            </YStack>
          </YStack>
        </YStack>
      </BottomSheet>
    </Portal>
  );
};

export default RasedSuccessSheet;
