import { XStack, YStack } from 'tamagui';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { CtsAttachmentIconSvg, CtsTrackIconSvg } from 'assets/icons';
import Typography from 'ui/typography';
import { Portal } from '@gorhom/portal';
import { FC, RefObject, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
  canSign: string;
  onPressAttachment: VoidFunction;
  onPressTrack: VoidFunction;
};
const CmsBottomTabOptionsSheet: FC<IPropsType> = ({
  bottomSheetRef,
  canSign,
  onPressAttachment,
  onPressTrack,
}) => {
  const { t } = useTranslation();

  const menuList = useMemo(() => {
    return [
      ...(canSign === 'True'
        ? [
            {
              id: '6',
              label: t('cms.attachments'),
              icon: CtsAttachmentIconSvg,
              onPress: () => {
                onPressAttachment();
              },
            },
          ]
        : []),
      {
        id: '7',
        label: t('cms.track'),
        icon: CtsTrackIconSvg,
        onPress: () => {
          onPressTrack();
        },
      },
    ];
  }, [canSign]);

  return (
    <Portal>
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
        snapPoints={[250]}
        enablePanDownToClose
      >
        <YStack f={1} pt='$15' px='$16'>
          <YStack f={1} gap='$14'>
            {menuList?.map(val => (
              <XStack
                key={val.id}
                gap='$10'
                ai='center'
                bw='$1'
                px='$16'
                py='$10'
                br='$3'
                borderColor='#F0F0F0'
                onPress={val.onPress}
              >
                <val.icon />
                <Typography size='$16' col='#000'>
                  {val.label}
                </Typography>
              </XStack>
            ))}
          </YStack>
        </YStack>
      </BottomSheet>
    </Portal>
  );
};

export default CmsBottomTabOptionsSheet;
