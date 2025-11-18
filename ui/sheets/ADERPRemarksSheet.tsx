import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import { AddNewTaskIconSVG } from 'assets/icons';
import { FC, RefObject, useState } from 'react';
import { Keyboard } from 'react-native';
import { XStack, YStack } from 'tamagui';
import Button from 'ui/button';
import Typography from 'ui/typography';

import { Portal } from '@gorhom/portal';
import { useTranslation } from 'react-i18next';
import i18n from 'utils/i18n';

type IPropsType = {
  handleSubmit: (remarks: string) => void;
  bottomSheetRef: RefObject<BottomSheet>;
  isLoading: boolean;
};

const ADERPRemarksSheet: FC<IPropsType> = ({
  bottomSheetRef,
  handleSubmit,
  isLoading,
}) => {
  const [t] = useTranslation();

  const [remarks, setRemarks] = useState('');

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
          snapPoints={[180]}
          enablePanDownToClose
        >
          <YStack f={1} p='$16'>
            <XStack ai='center'>
              <AddNewTaskIconSVG />
              <Typography marginStart='$6' size='$14' medium>
                {t('home.enterRemarks')}
              </Typography>
            </XStack>

            <XStack mt='$16' mb='$30'>
              <BottomSheetTextInput
                textAlign={i18n.language === 'ar' ? 'right' : 'left'}
                style={{ width: '100%' }}
                placeholder={t('common.writeHere')}
                value={remarks}
                onChangeText={setRemarks}
              />
            </XStack>
            <Button
              mb='$16'
              size='large'
              onPress={() => {
                handleSubmit(remarks);
                Keyboard.dismiss();
              }}
              isLoading={isLoading}
            >
              {t('common.submit')}
            </Button>
          </YStack>
        </BottomSheet>
      </Portal>
    </>
  );
};

export default ADERPRemarksSheet;
