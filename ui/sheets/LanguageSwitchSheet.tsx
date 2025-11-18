import { Circle, Portal, XStack, YStack } from 'tamagui';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { FC, RefObject, useState } from 'react';
import { CheckIconSvg, GlobeSvgIcon } from 'assets/icons';
import Typography from 'ui/typography';
import { useTranslation } from 'react-i18next';
import i18n, { changeAppLanguage } from 'utils/i18n';
import { appUnsubscribeFromTopic } from 'utils/firebase.utils';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

const languages = [
  {
    language: 'English',
    code: 'en',
  },
  {
    language: 'العربية',
    code: 'ar',
  },
];

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
};

const LanguageSwitchSheet: FC<IPropsType> = ({ bottomSheetRef }) => {
  const { t } = useTranslation();

  const [changeLang, setChangLang] = useState('');

  return (
    <Portal zi='$4'>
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
        snapPoints={[206]}
        enablePanDownToClose
      >
        <YStack f={1} py='$20'>
          <XStack px='$16' ai='center' gap='$10' mb='$10'>
            <GlobeSvgIcon />
            <Typography size='$14' medium>
              {t('common.selectLanguage')}
            </Typography>
          </XStack>

          {languages.map((val, idx) => {
            const isActive = i18n.language
              ? val.code === i18n.language
              : val.code === 'en';
            return (
              <XStack
                key={val.code}
                px='$16'
                py='$11'
                ai='center'
                jc='space-between'
                bbw={idx === 0 ? '$1' : '$0'}
                bbc='#EEEEEE'
                gap='$10'
                disabled={!!changeLang || isActive}
                onPress={async () => {
                  setChangLang(val.code);
                  await appUnsubscribeFromTopic();
                  await changeAppLanguage();
                }}
              >
                <Typography size='$14' medium color='#464646'>
                  {val.language}
                </Typography>

                {val.code === changeLang && !isActive ? (
                  <DefaultSpinner />
                ) : isActive ? (
                  <Circle
                    size='$20'
                    bg='$primary'
                    ai='center'
                    jc='center'
                    bw='$1'
                    boc='$primary'
                  >
                    <CheckIconSvg />
                  </Circle>
                ) : (
                  <Circle
                    size='$20'
                    bw='$1'
                    boc='#D9D9D9'
                    ai='center'
                    jc='center'
                  />
                )}
              </XStack>
            );
          })}
        </YStack>
      </BottomSheet>
    </Portal>
  );
};

export default LanguageSwitchSheet;
