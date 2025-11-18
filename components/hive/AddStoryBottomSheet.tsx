import { FC, RefObject, useMemo } from 'react';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal, XStack, YStack } from 'tamagui';
import Typography from 'ui/typography';

import { router } from 'expo-router';
import { PostIconSvg, StoryIconSvg } from 'assets/icons';
import { useTranslation } from 'react-i18next';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
};

const AddStoryBottomSheet: FC<IPropsType> = ({ bottomSheetRef }) => {
  const [t] = useTranslation();
  const menuList = useMemo(
    () => [
      {
        title: t('hive.post'),
        icon: <PostIconSvg />,
        onPress: () => {
          bottomSheetRef.current?.close();
          router.navigate({
            pathname: '/private/hive/createHive',
            params: { type: '1' },
          });
        },
      },
      {
        title: t('hive.story'),
        icon: <StoryIconSvg />,
        onPress: () => {
          bottomSheetRef.current?.close();
          router.navigate({
            pathname: '/private/hive/createHive',
            params: { type: '2' },
          });
        },
      },
    ],
    []
  );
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
        snapPoints={[180]}
        enablePanDownToClose={false}
      >
        <YStack f={1} bg={'white'}>
          <YStack f={1} px='$24' pt='$24' jc={'center'} ai='center'>
            {menuList.map(menu => (
              <XStack
                key={menu.title}
                ai='center'
                px='$14'
                py='$15'
                br='$3'
                bw='$1'
                borderColor={'$gray/200'}
                gap='$10'
                mb='$10'
                onPress={() => {
                  if (menu.onPress) {
                    menu.onPress();
                  }
                  bottomSheetRef.current?.close();
                }}
              >
                {menu.icon}
                <Typography f={1} size='$14' semiBold col='#000'>
                  {menu.title}
                </Typography>
              </XStack>
            ))}
          </YStack>
        </YStack>
      </BottomSheet>
    </Portal>
  );
};

export default AddStoryBottomSheet;
