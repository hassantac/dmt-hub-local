import { XStack, YStack } from 'tamagui';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { FC, RefObject, useEffect, useRef, useState } from 'react';
import {
  AddNewTaskIconSVG,
  MicroPhoneIconSvg,
  SelectDateIconSVG,
  SelectFileIconSVG,
  SelectUserIconSVG,
} from 'assets/icons';
import Typography from 'ui/typography';
import Button from 'ui/button';
import { Keyboard } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import SelectUserSheet from './SelectUserSheet';
import { Portal } from '@gorhom/portal';
import { Controller, useForm } from 'react-hook-form';
import {
  IAddTaskApiType,
  IAddTaskFormType,
  ITaskWidgetType,
} from 'types & schemas/task/task.types';
import { zodResolver } from '@hookform/resolvers/zod';
import { addTaskFormSchema } from 'types & schemas/task/task.schemas';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import moment from 'moment';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { Toast } from 'react-native-toast-notifications';
import { router } from 'expo-router';
import mime from 'mime';
import { useTranslation } from 'react-i18next';
import ImageAndDocPicker from 'ui/general/ImageAndDocPicker';
import { ImagePickerAsset } from 'expo-image-picker';
import { DocumentPickerAsset } from 'expo-document-picker';
import useTopics from 'hooks/useTopics';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import i18n from 'utils/i18n';
import RHFFieldWithMicWithSheet from 'components/hook-form/RHFFieldWithMicForSheet';
import AsyncStorage from '@react-native-async-storage/async-storage';
import TextField from 'ui/forms/TextField';
import Switch from 'ui/forms/Switch';

type IPropsType = {
  widgetType: ITaskWidgetType | null;
  bottomSheetRef: RefObject<BottomSheet>;
};

type IFileType = {
  uri: string;
  type: string;
  name: string;
};

const defaultValues = {
  taskName: '',
  taskMember: 0,
  taskDueDate: '',
  description: '',
  topicId: 0,
};

const AddNewTaskSheet: FC<IPropsType> = ({ bottomSheetRef, widgetType }) => {
  const queryClient = useQueryClient();
  const { topicsList, isLoading: topicsLoading } = useTopics({
    enabled: widgetType === 'US' || widgetType === 'PPC',
    widgetType: widgetType,
  });

  const [micLanguage, setMicLanguage] = useState(
    i18n.language === 'ar' ? 'ar' : 'en'
  );
  const [listening, setListening] = useState(false);
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [files, setFiles] = useState<IFileType[]>([]);
  const userBottomSheetRef = useRef<BottomSheet>(null);
  const [t] = useTranslation();

  const methods = useForm<IAddTaskFormType>({
    resolver: zodResolver(addTaskFormSchema),
    defaultValues,
  });

  const { handleSubmit, reset, control } = methods;

  const closeBottomSheet = () => {
    reset(defaultValues);
    setFiles([]);
    bottomSheetRef.current?.close();
  };

  const { mutateAsync: uploadAttachment, isPending: attachmentLoading } =
    useMutation({
      mutationKey: ['taskManagement/attachment/upload'],
      mutationFn: (body: { taskId: number; file: any }) =>
        axios.post(
          `/v1/taskManagement/attachment/upload?taskId=${body.taskId}`,
          body.file,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          }
        ),
      onSuccess: (res: AxiosApiResponse<unknown>) => {
        if (res.data.status) {
        } else {
          Toast.show(res?.data?.error?.message_En ?? '', {
            type: 'error',
          });
        }
      },
      onError: (err: AxiosErrorResponse) => {
        console.log('error-->', err?.response?.data?.error.message_Ar);
      },
    });

  const { mutate: addTask, isPending: isLoading } = useMutation({
    mutationKey: ['taskManagement/task/save'],
    mutationFn: (body: IAddTaskApiType) =>
      axios.post(`/v1/taskManagement/task/save`, body),
    onSuccess: async (
      res: AxiosApiResponse<{
        taskId: number;
      }>
    ) => {
      if (res.data.status) {
        if (files?.length > 0) {
          const filesAsync = files.map(val => {
            const formData = new FormData();

            formData?.append('file', val as any);

            return uploadAttachment({
              taskId: res?.data?.result?.taskId,
              file: formData,
            });
          });

          await Promise.all(filesAsync);
          Toast.show(t('home.taskAddedSuccessfully'), {
            type: 'success',
          });
          closeBottomSheet();
          setTimeout(() => {
            router.navigate(
              `/private/task/task-detail/${res?.data?.result?.taskId}`
            );
          }, 200);
        } else {
          Toast.show(t('home.taskAddedSuccessfully'), {
            type: 'success',
          });
          closeBottomSheet();
          setTimeout(() => {
            router.navigate(
              `/private/task/task-detail/${res?.data?.result?.taskId}`
            );
          }, 200);
        }
        queryClient.invalidateQueries({
          queryKey: ['taskManagement/task/search'],
        });
        queryClient.invalidateQueries({
          queryKey: ['taskManagement/task/counts'],
        });
        queryClient.invalidateQueries({
          queryKey: ['taskManagement/widget/count'],
        });
      } else {
        Toast.show(res?.data?.error?.message_En ?? '', {
          type: 'error',
        });
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data?.error.message_Ar);
    },
  });

  const onSubmit = (data: IAddTaskFormType) => {
    addTask({
      ...data,
      topicId: data?.topicId as number,
      taskMembers: [data.taskMember],
      activityType: null,
      taskId: null,
      completedPercentage: null,
    });
    Keyboard.dismiss();
  };

  useEffect(() => {
    (async function () {
      const savedMicLang = await AsyncStorage.getItem('micLanguage');
      if (!!savedMicLang) {
        setMicLanguage(savedMicLang);
      }
    })();
  }, []);

  const toggleMicLanguage = async () => {
    if (micLanguage === 'ar') {
      setMicLanguage('en');
      await AsyncStorage.setItem('micLanguage', 'en');
    } else if (micLanguage === 'en') {
      setMicLanguage('ar');
      await AsyncStorage.setItem('micLanguage', 'ar');
    }
  };

  return (
    <>
      <Portal>
        <BottomSheet
          keyboardBlurBehavior='restore'
          android_keyboardInputMode='adjustResize'
          handleIndicatorStyle={{ width: 100, backgroundColor: '#E3E3E3' }}
          backdropComponent={dropProps => (
            <BottomSheetBackdrop
              {...dropProps}
              appearsOnIndex={0}
              disappearsOnIndex={-1}
              onPress={() => {
                requestAnimationFrame(() => Keyboard.dismiss());
                closeBottomSheet();
              }}
            />
          )}
          index={-1}
          containerStyle={{
            borderRadius: 0,
            marginTop: 40,
          }}
          ref={bottomSheetRef}
          snapPoints={[550]}
          enablePanDownToClose={false}
        >
          <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
            <YStack f={1} p='$16'>
              <XStack pb='$10'>
                <AddNewTaskIconSVG />
                <Typography marginStart='$6' size='$14' medium>
                  {t('home.addNewTask')}
                  {widgetType === 'US'
                    ? `(${t('task.underSecretaryDirection')})`
                    : widgetType === 'PPC'
                    ? `(${t('task.taskManagementPPC')})`
                    : ''}
                </Typography>
              </XStack>
              <BottomSheetScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ flexGrow: 1 }}
              >
                <TextField
                  h='$50'
                  startIcon={<MicroPhoneIconSvg />}
                  LabelProps={{ size: '$14', fontWeight: 400 }}
                  value={micLanguage === 'ar' ? 'العربية' : 'English'}
                  disabled
                  ContainerProps={{ mt: '$16' }}
                  endIcon={
                    <Switch
                      disabled={listening}
                      outlineColor='unset'
                      size='$25'
                      $lgMobiles={{ size: '$30' }}
                      checked={micLanguage === 'en'}
                      onCheckedChange={toggleMicLanguage}
                      backgroundColor={
                        micLanguage === 'en' ? '$primary' : '#FA9D39'
                      }
                      borderColor={
                        micLanguage === 'en' ? '$primary' : '#FA9D39'
                      }
                    />
                  }
                />
                <RHFFieldWithMicWithSheet
                  micLanguage={micLanguage}
                  name='taskName'
                  placeholder={t('home.taskNamePlaceholder')}
                  label={t('home.taskName')}
                  LabelProps={{ size: '$14', fontWeight: 400 }}
                  ContainerProps={{ mt: '$16' }}
                  isListening={listening}
                  onMicActive={() => {
                    setListening(true);
                  }}
                  onMicDeActive={() => {
                    setListening(false);
                  }}
                />
                {widgetType === 'US' || widgetType === 'PPC' ? (
                  <RHFSelectField
                    name='topicId'
                    variant='medium'
                    h='$50'
                    label={t('task.topic')}
                    placeholder={t('home.select')}
                    optionWindowTitle={t('task.selectTopic')}
                    options={topicsList}
                    isLoading={topicsLoading}
                    LabelProps={{ size: '$14', fontWeight: 400 }}
                    ValueTextProps={{ fontWeight: 400 }}
                    PlaceholderTextProps={{
                      color: '#898989',
                      fontWeight: 400,
                    }}
                    ContainerProps={{ mt: '$16' }}
                  />
                ) : null}
                <XStack jc='space-between' mt='$20'>
                  <XStack gap='$8'>
                    <Controller
                      control={control}
                      name='taskMember'
                      render={({ field, fieldState: { error } }) => {
                        return (
                          <>
                            <XStack
                              onPress={() =>
                                userBottomSheetRef.current?.expand()
                              }
                            >
                              <SelectUserIconSVG
                                fill={
                                  !!error
                                    ? 'red'
                                    : field?.value
                                    ? '#00A2A0'
                                    : '#F4F4F4'
                                }
                                stroke={
                                  !!error
                                    ? 'white'
                                    : field?.value
                                    ? 'white'
                                    : '#5C6068'
                                }
                              />
                            </XStack>
                            <SelectUserSheet
                              bottomSheetRef={userBottomSheetRef}
                              foreignBottomSheetRef={bottomSheetRef}
                              onSelect={val => {
                                field.onChange(val);
                                userBottomSheetRef.current?.close();
                              }}
                              selectedUserId={field.value}
                            />
                          </>
                        );
                      }}
                    />
                    <Controller
                      control={control}
                      name='taskDueDate'
                      render={({ field, fieldState: { error } }) => {
                        return (
                          <>
                            <XStack
                              onPress={() => {
                                requestAnimationFrame(() =>
                                  setOpenDatePicker(true)
                                );
                              }}
                            >
                              <SelectDateIconSVG
                                fill={
                                  !!error
                                    ? 'red'
                                    : field?.value
                                    ? '#00A2A0'
                                    : '#F4F4F4'
                                }
                                stroke={
                                  !!error
                                    ? 'white'
                                    : field?.value
                                    ? 'white'
                                    : '#5C6068'
                                }
                              />
                            </XStack>
                            <DateTimePickerModal
                              isVisible={openDatePicker}
                              mode={'date'}
                              minimumDate={new Date()}
                              date={
                                field.value
                                  ? new Date(
                                      moment(field.value).format('YYYY-MM-DD')
                                    )
                                  : new Date()
                              }
                              onConfirm={date => {
                                field.onChange(date.toISOString());
                                requestAnimationFrame(() => {
                                  setTimeout(() => {
                                    setOpenDatePicker(false);
                                  }, 0);
                                });
                              }}
                              onCancel={() => {
                                requestAnimationFrame(() =>
                                  setOpenDatePicker(false)
                                );
                              }}
                            />
                          </>
                        );
                      }}
                    />
                    <ImageAndDocPicker
                      multiple
                      onSuccess={(assets, variant) => {
                        if (assets?.length) {
                          if (variant === 'image') {
                            const newAsset = assets as ImagePickerAsset[];
                            const newFiles: IFileType[] = newAsset.map(val => ({
                              uri: val.uri as string,
                              type: mime.getType(
                                val?.fileName as string
                              ) as string,
                              name: val.fileName as string,
                            }));
                            setFiles([...files, ...newFiles]);
                          } else {
                            const newAsset = assets as DocumentPickerAsset[];
                            const newFiles: IFileType[] = newAsset.map(val => ({
                              uri: val.uri as string,
                              type: mime.getType(val?.name as string) as string,
                              name: val.name as string,
                            }));
                            setFiles([...files, ...newFiles]);
                          }
                        }
                      }}
                    >
                      <XStack>
                        <SelectFileIconSVG
                          fill={files?.length > 0 ? '#00A2A0' : '#F4F4F4'}
                          color={files?.length ? 'white' : '#5C6068'}
                        />
                      </XStack>
                    </ImageAndDocPicker>
                  </XStack>
                </XStack>
                <YStack mt='$20'>
                  <RHFFieldWithMicWithSheet
                    micLanguage={micLanguage}
                    isMultiline
                    name='description'
                    placeholder={t('home.writeHere')}
                    label={t('home.description')}
                    LabelProps={{ size: '$14', fontWeight: 400 }}
                    isListening={listening}
                    onMicActive={() => {
                      setListening(true);
                    }}
                    onMicDeActive={() => {
                      setListening(false);
                    }}
                  />
                </YStack>
              </BottomSheetScrollView>
              <FormSubmitter>
                <Button mt='$14' isLoading={isLoading || attachmentLoading}>
                  {t('home.create')}
                </Button>
              </FormSubmitter>
            </YStack>
          </FormProvider>
        </BottomSheet>
      </Portal>
    </>
  );
};

export default AddNewTaskSheet;
