import { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import BottomSheet from '@gorhom/bottom-sheet';
import {
  AddIconSvg,
  DeleteFileIconSvg,
  HeadphoneIconSvg,
  XCloseIconSvg,
} from 'assets/icons';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import useAskItCategories from 'hooks/useAskItCategories';
import useAskItItems from 'hooks/useAskItItems';
import useAskItSubCategories from 'hooks/useAskItSubCategories';
import { FC, RefObject, useState } from 'react';
import { useForm } from 'react-hook-form';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Portal, XStack, YStack } from 'tamagui';
import { IAskItFormType } from 'types & schemas/askIt/askIt.types';
import Button from 'ui/button';
import Typography from 'ui/typography';
import { zodResolver } from '@hookform/resolvers/zod';
import { askItFormSchema } from 'types & schemas/askIt/askIt.schemas';
import { find } from 'lodash';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { Toast } from 'react-native-toast-notifications';
import RenderFileIcon from 'ui/general/RenderFileIcon';
import RHFBottomSheetTextArea from 'components/hook-form/RHFBottomsheetTextArea';
import { Keyboard } from 'react-native';
import mime from 'mime';
import { useTranslation } from 'react-i18next';
import IconButton from 'ui/general/IconButton';
import ImageAndDocPicker from 'ui/general/ImageAndDocPicker';
import { ImagePickerAsset } from 'expo-image-picker';
import { DocumentPickerAsset } from 'expo-document-picker';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
};

type IFile = {
  uri: string;
  type: string;
  name: string;
};

const defaultValues = {
  categoryId: '',
  subCategoryId: '',
  itemId: '',
  description: '',
};

const AskItSheet: FC<IPropsType> = ({ bottomSheetRef }) => {
  const { bottom } = useSafeAreaInsets();
  const { categoriesList, isLoading: categoryLoading } = useAskItCategories();

  const [file, setFile] = useState<IFile | null>(null);
  const [t] = useTranslation();

  const methods = useForm<IAskItFormType>({
    resolver: zodResolver(askItFormSchema),
    defaultValues,
  });

  const { handleSubmit, watch, reset } = methods;

  const categoryId = watch('categoryId');
  const subCategoryId = watch('subCategoryId');
  const { subCategoriesList, isLoading: subCategoryLoading } =
    useAskItSubCategories({ categoryId });
  const { itemsList, isLoading: itemLoading } = useAskItItems({
    categoryId,
    subCategoryId,
  });

  const { mutate: submitAskIt, isPending: isLoading } = useMutation({
    mutationKey: ['askit/submitRequest'],
    mutationFn: (body: any) =>
      axios.post(`/v1/askit/submitRequest`, body, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }),
    onSuccess: (res: AxiosApiResponse<string>) => {
      if (res.data.result) {
        reset(defaultValues);
        bottomSheetRef.current?.close();
        Toast.show(`${t('toast.askITRequest')}${res?.data?.result}`, {
          type: 'success',
        });
      } else {
        bottomSheetRef.current?.close();
        Toast.show(res?.data?.error?.message_En ?? '', {
          type: 'error',
        });
      }
    },
    onError: (err: AxiosErrorResponse) => {
      bottomSheetRef.current?.close();
      console.log('error-->', err?.response?.data?.error.message_Ar);
    },
  });

  const onSubmit = async (data: IAskItFormType) => {
    const category = find(categoriesList, { value: data.categoryId });
    const subCategory = find(subCategoriesList, { value: data.subCategoryId });
    const item = find(itemsList, { value: data.itemId });

    const newData = {
      category: {
        key: category?.value,
        value: category?.label,
      },
      subCategory: {
        key: subCategory?.value,
        value: subCategory?.label,
      },
      description: data?.description ?? '',
    };

    if (!!item) {
      newData['item'] = {
        key: item?.value,
        value: item?.label,
      };
    } else {
      newData['item'] = null;
    }

    const formData = new FormData();
    formData.append('data', JSON.stringify(newData));
    if (!!file) {
      formData?.append('file', file as any);
    }

    submitAskIt(formData);
    Keyboard.dismiss();
  };

  return (
    <Portal zIndex='$1'>
      <BottomSheet
        keyboardBlurBehavior='restore'
        android_keyboardInputMode='adjustResize'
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
            onPress={() => requestAnimationFrame(() => Keyboard.dismiss())}
          />
        )}
        index={-1}
        containerStyle={{
          borderRadius: 0,
        }}
        ref={bottomSheetRef}
        snapPoints={['85%']}
        enablePanDownToClose={true}
        onChange={() => {
          reset(defaultValues);
          setFile(null);
        }}
      >
        <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
          <YStack
            pt='$5'
            paddingEnd='$16'
            paddingStart='$16'
            $lgMobiles={{ p: '$16' }}
            pb={bottom}
            f={1}
          >
            <XStack ai='center' jc='space-between' gap='$20'>
              <XStack ai='center' gap='$10'>
                <HeadphoneIconSvg />
                <Typography size='$16' semiBold>
                  {t('home.askIT')}
                </Typography>
              </XStack>
              <IconButton
                icon={XCloseIconSvg}
                onPress={() => {
                  reset(defaultValues);
                  setFile(null);
                  bottomSheetRef.current?.close();
                }}
              />
            </XStack>
            <KeyboardAwareScrollView
              showsVerticalScrollIndicator={false}
              automaticallyAdjustKeyboardInsets
              contentContainerStyle={{ flexGrow: 1, marginTop: 18 }}
            >
              <RHFSelectField
                name='categoryId'
                label={t('home.selectCategory')}
                placeholder={t('common.pleaseSelect')}
                optionWindowTitle={t('home.selectCategory')}
                options={categoriesList}
                isLoading={categoryLoading}
                ContainerProps={{ mb: '$16' }}
              />
              <RHFSelectField
                name='subCategoryId'
                label={t('home.selectSubcategory')}
                placeholder={t('common.pleaseSelect')}
                optionWindowTitle={t('home.selectSubcategory')}
                options={subCategoriesList}
                isLoading={subCategoryLoading}
                ContainerProps={{ mb: '$16' }}
              />
              {itemsList?.length > 0 && (
                <RHFSelectField
                  name='itemId'
                  label={t('home.selectItem')}
                  placeholder={t('common.pleaseSelect')}
                  optionWindowTitle={t('home.selectItem')}
                  options={itemsList}
                  isLoading={itemLoading}
                  ContainerProps={{ mb: '$16' }}
                />
              )}
              <RHFBottomSheetTextArea
                name='description'
                label={t('home.description')}
                placeholder={t('home.writeHere')}
                ContainerProps={{ mb: '$16' }}
              />
              <XStack ai='center' gap='$10' mb='$25' $lgMobiles={{ mb: '$16' }}>
                {file && file.name ? (
                  <XStack
                    position='relative'
                    h='$64'
                    w='$64'
                    ai='center'
                    jc='center'
                    bg='#F7F7F7'
                    br='$2'
                  >
                    <XStack
                      pos='absolute'
                      top='$-4'
                      r='$-4'
                      onPress={() => setFile(null)}
                    >
                      <DeleteFileIconSvg />
                    </XStack>
                    <RenderFileIcon fileType={file.type} />
                  </XStack>
                ) : (
                  <ImageAndDocPicker
                    onSuccess={(assets, variant) => {
                      const asset = assets[0];

                      if (!!asset) {
                        if (variant === 'image') {
                          const newAsset = asset as ImagePickerAsset;
                          const newFile = {
                            uri: newAsset.uri as string,
                            type: mime.getType(
                              newAsset?.fileName as string
                            ) as string,
                            name: newAsset?.fileName as string,
                          };

                          setFile(newFile);
                        } else {
                          const newAsset = asset as DocumentPickerAsset;
                          const newFile = {
                            uri: newAsset.uri as string,
                            type: mime.getType(
                              newAsset?.name as string
                            ) as string,
                            name: newAsset.name as string,
                          };
                          setFile(newFile);
                        }
                      }
                    }}
                  >
                    <XStack
                      h='$64'
                      w='$64'
                      ai='center'
                      jc='center'
                      bg='#F7F7F7'
                      br='$2'
                    >
                      <AddIconSvg />
                    </XStack>
                  </ImageAndDocPicker>
                )}
              </XStack>
            </KeyboardAwareScrollView>
            <FormSubmitter>
              <Button isLoading={isLoading} mb='$8'>
                {t('home.sendIssue')}
              </Button>
            </FormSubmitter>
          </YStack>
        </FormProvider>
      </BottomSheet>
    </Portal>
  );
};

export default AskItSheet;
