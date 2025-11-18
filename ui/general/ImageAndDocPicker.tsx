import { FC, PropsWithChildren, useRef } from 'react';
import {
  InteractionManager,
  Keyboard,
  Platform,
  Pressable,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal, XStack, YStack } from 'tamagui';
import { useTranslation } from 'react-i18next';
import {
  ChooseDocIconSvg,
  ChooseFileIconSvg,
  ChooseGalleryIconSvg,
} from 'assets/icons';
import Typography from 'ui/typography';

interface IPropsType extends PropsWithChildren {
  multiple?: boolean;
  disabled?: boolean;
  DocumentPickerOptions?: DocumentPicker.DocumentPickerOptions;
  ImagePickerOptions?: ImagePicker.ImagePickerOptions;
  onSuccess?: (
    data: DocumentPicker.DocumentPickerAsset[] | ImagePicker.ImagePickerAsset[],
    variant?: 'document' | 'image'
  ) => void;
}

const ImageAndDocPicker: FC<IPropsType> = ({
  children,
  multiple = false,
  disabled = false,
  DocumentPickerOptions = {},
  ImagePickerOptions = {},
  onSuccess,
}) => {
  const { t } = useTranslation();
  const bottomSheetRef = useRef<BottomSheet>(null);

  const pickDocument = async () => {
    const newOptions = {
      type: DocumentPickerOptions?.type ?? '*/*', // All file types
      copyToCacheDirectory: DocumentPickerOptions?.copyToCacheDirectory || true,
      multiple: DocumentPickerOptions?.multiple || multiple,
    };
    const result = await DocumentPicker.getDocumentAsync(newOptions);

    if (result?.canceled || !result?.assets?.length) return;

    if (!!onSuccess) {
      onSuccess(result.assets, 'document');
    }
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes:
        ImagePickerOptions?.mediaTypes || ImagePicker.MediaTypeOptions.All,
      quality: ImagePickerOptions?.quality || 1,
      allowsMultipleSelection:
        ImagePickerOptions?.allowsMultipleSelection || multiple,
      base64: ImagePickerOptions?.base64 || true,
      ...ImagePickerOptions,
    });

    if (result?.canceled || !result?.assets?.length) return;

    if (!!onSuccess) {
      onSuccess(result.assets, 'image');
    }
  };

  return (
    <>
      <Pressable
        disabled={disabled}
        onPress={() => {
          Keyboard.dismiss();
          if (Platform.OS === 'ios') {
            bottomSheetRef?.current?.expand();
          } else {
            pickDocument();
          }
        }}
      >
        {children}
      </Pressable>
      <Portal zIndex='$5'>
        <BottomSheet
          keyboardBlurBehavior='restore'
          enableContentPanningGesture={false}
          handleIndicatorStyle={{
            backgroundColor: '#E3E3E3',
            width: 118,
            height: 4,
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
            borderRadius: 16,
          }}
          ref={bottomSheetRef}
          snapPoints={[205]}
          enablePanDownToClose
        >
          <YStack f={1} p='$16'>
            <XStack ai='center' gap='$6' mb='$12'>
              <ChooseDocIconSvg />
              <Typography size='$14' medium>
                {t('common.chooseDocument')}
              </Typography>
            </XStack>
            <XStack
              py='$12'
              bbw='$1'
              ai='center'
              jc='space-between'
              gap='$10'
              bbc='#E7E7E7'
              onPress={() => {
                bottomSheetRef.current?.close();
                InteractionManager.runAfterInteractions(() => {
                  pickDocument();
                });
              }}
            >
              <Typography size='$14'>{t('common.chooseFromFiles')}</Typography>
              <ChooseFileIconSvg />
            </XStack>
            <XStack
              py='$12'
              ai='center'
              jc='space-between'
              gap='$10'
              onPress={() => {
                bottomSheetRef.current?.close();
                InteractionManager.runAfterInteractions(() => {
                  pickImage();
                });
              }}
            >
              <Typography size='$14'>
                {t('common.chooseFromGallery')}
              </Typography>
              <ChooseGalleryIconSvg />
            </XStack>
          </YStack>
        </BottomSheet>
      </Portal>
    </>
  );
};

export default ImageAndDocPicker;
