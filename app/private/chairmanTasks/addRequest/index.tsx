import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AddIconSvg,
  DeleteFileIconSvg,
  MicroPhoneIconSvg,
  OutlineDateCalendar,
  PriorityFlagIconSvg,
} from 'assets/icons';
import axios from 'axios';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import RHFDateField from 'components/hook-form/RHFDateField';
import RHFFieldWithMic from 'components/hook-form/RHFFieldWithMic';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import { router, useLocalSearchParams } from 'expo-router';
import useChairmanTaskAssigneeList from 'hooks/useChairmanTaskAssigneeList';
import useChairmanTaskPriority from 'hooks/useChairmanTaskPriority';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Toast } from 'react-native-toast-notifications';
import { XStack, YStack } from 'tamagui';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addChairmanTask } from 'types & schemas/chairmanTasks/chairmanTasks.schemas';
import {
  AddChairmanTaskApiResponseType,
  AddChairmanTaskApiType,
  AddChairmanTaskAttachmentType,
  IAddChairmanTaskFormType,
  IMandatoryFields,
} from 'types & schemas/chairmanTasks/chairmanTasks.types';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import Button from 'ui/button';
import Checkbox from 'ui/forms/Checkbox';
import Switch from 'ui/forms/Switch';
import TextField from 'ui/forms/TextField';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import TabRenderer, { ITab } from 'ui/general/TabRenderer';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';
import useChairmanTaskMandatoryFields from 'hooks/useChairmanTaskMandatoryFields';
import { keys, reject } from 'lodash';
import mime from 'mime';
import useCDWidgetPrivilege from 'hooks/useCDWidgetPrivilege';
import ImageAndDocPicker from 'ui/general/ImageAndDocPicker';
import { ImagePickerAsset } from 'expo-image-picker';
import { DocumentPickerAsset } from 'expo-document-picker';
import RenderFileIcon from 'ui/general/RenderFileIcon';

type IParamsType = {
  requestTypeId: string;
};

type IFile = {
  uri: string;
  type: string;
  name: string;
};

const AddRequest = () => {
  const { top } = useSafeAreaInsets();
  const [t] = useTranslation();
  const queryClient = useQueryClient();

  const { requestTypeId } = useLocalSearchParams<IParamsType>();
  const { CDWidgetPrivilege } = useCDWidgetPrivilege();

  const [micLanguage, setMicLanguage] = useState(
    i18n.language === 'ar' ? 'ar' : 'en'
  );
  const [listening, setListening] = useState(false);
  const [files, setFiles] = useState<IFile[]>([]);

  const defaultValues = useMemo<IAddChairmanTaskFormType>(
    () => ({
      requestType: +requestTypeId,
      priority: 3,
      title: '',
      action: '',
      assigneeToId: '',
      confidential: false,
      sendCopy: false,
      dueDate: '',
    }),
    [requestTypeId]
  );

  const methods = useForm<IAddChairmanTaskFormType>({
    resolver: zodResolver(addChairmanTask),
    defaultValues,
  });
  const { handleSubmit, watch, reset, control, setError } = methods;

  const requestType = watch('requestType');

  const { priorityList, isLoading: priorityLoading } =
    useChairmanTaskPriority();
  const { taskAssigneeList, isLoading: assigneeLoading } =
    useChairmanTaskAssigneeList({ requestTypeId: requestType });

  const { mandatoryFields } = useChairmanTaskMandatoryFields({
    requestTypeId: requestType,
  });

  const { mutateAsync: uploadAttachment, isPending: attachmentLoading } =
    useMutation({
      mutationKey: ['chairmanOffice/attachment/upload'],
      mutationFn: (body: AddChairmanTaskAttachmentType) =>
        axios.post(
          `/v1/chairmanOffice/attachment/upload?requestId=${body?.requestId}&stepId=${body?.stepId}`,
          body.file,
          {
            headers: {
              'content-type': 'multipart/form-data',
            },
          }
        ),
      onSuccess: (res: AxiosApiResponse<unknown>) => {
        if (!res.data.status) {
          Toast.show(res?.data?.error?.message_En ?? '', {
            type: 'error',
          });
        }
      },
      onError: (err: AxiosErrorResponse) => {
        console.log('error-->', err);
      },
      retry: 2,
    });

  const { mutate: addRequest, isPending: isLoading } = useMutation({
    mutationKey: ['chairmanOffice/save'],
    mutationFn: (body: AddChairmanTaskApiType) =>
      axios.post(`/v1/chairmanOffice/save`, body),
    onSuccess: async (
      res: AxiosApiResponse<AddChairmanTaskApiResponseType>
    ) => {
      if (res.data.status) {
        await Promise.all(
          files.map(val => {
            const formData = new FormData();
            formData?.append('file', val as any);
            return uploadAttachment({
              file: formData,
              requestId: res?.data?.result?.requestId,
              stepId: res?.data?.result?.stepId,
            });
          })
        );
        reset(defaultValues);
        setFiles([]);
        queryClient.invalidateQueries({
          queryKey: ['chairmanOffice/count'],
        });
        queryClient.invalidateQueries({
          queryKey: ['chairmanOffice/list'],
        });
        router.back();
        Toast.show(t('toast.taskAddedSuccessfully'), {
          type: 'success',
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

  const validateMandatoryFields = (
    data: IAddChairmanTaskFormType,
    validationRules: IMandatoryFields[]
  ) => {
    if (!validationRules?.length) {
      return {
        isValid: true,
        errors: {},
      };
    }

    const errors = {};

    const mandatoryFields = validationRules.map(rule => rule.name);

    // Check each mandatory field
    mandatoryFields.forEach(fieldName => {
      const fieldValue = data[fieldName];

      // Check if field is empty or undefined
      if (
        fieldValue === undefined ||
        fieldValue === null ||
        fieldValue === '' ||
        fieldValue === 0
      ) {
        errors[fieldName] = true;
      }
    });

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  };

  const onSubmit = (data: IAddChairmanTaskFormType) => {
    const validation = validateMandatoryFields(data, mandatoryFields);
    if (!validation?.isValid) {
      keys(validation.errors)?.forEach(val => {
        setError(val as any, {
          type: 'manual',
          message: t('message.thisFieldIsMandatory'),
        });
      });
      return;
    }
    const newBody: AddChairmanTaskApiType = {
      action: data?.action,
      assigneeToId: +data?.assigneeToId,
      confidential: data?.confidential ? 1 : 0,
      dueDate: data?.dueDate,
      priority: data?.priority,
      requestType: data?.requestType,
      sendCopy: data?.sendCopy ? 1 : 0,
      title: data?.title,
    };

    addRequest(newBody);
  };

  const tabsList: ITab[] = useMemo(
    () => [
      ...(CDWidgetPrivilege?.taskManagement
        ? [
            {
              id: 1,
              name: t('task.taskManagement'),
            },
          ]
        : []),
      ...(CDWidgetPrivilege?.emiratiAffairs
        ? [
            {
              id: 2,
              name: t('task.emiratiAffairs'),
            },
          ]
        : []),
    ],
    [CDWidgetPrivilege]
  );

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
    <YStack f={1} pt={top} bg='white'>
      <PrimaryHeader hasBackBtn title={t('task.addNewRequest')} />
      <TabRenderer
        activeTab={requestType}
        onChangeTab={val => {
          reset({
            ...defaultValues,
            requestType: val as number,
          });
          setFiles([]);
        }}
        tabs={tabsList}
        variant='button'
      />
      <YStack px='$16' pt='$20' f={1}>
        <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
          <KeyboardAwareScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ flexGrow: 1 }}
            style={{ flex: 1 }}
          >
            {/* only for emirate */}
            <YStack display={requestType === 1 ? 'none' : 'flex'} f={1}>
              <TextField
                startIcon={<MicroPhoneIconSvg />}
                LabelProps={{ size: '$14', color: '#7B7B7B' }}
                // label={t('task.micLanguage')}
                value={micLanguage === 'ar' ? 'العربية' : 'English'}
                disabled
                ContainerProps={{ mb: '$16' }}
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
                    borderColor={micLanguage === 'en' ? '$primary' : '#FA9D39'}
                  />
                }
              />

              <YStack mb='$16' gap='$8'>
                <XStack ai='center' gap='$10'>
                  <Typography size='$14' color='#7B7B7B'>
                    {t('task.priority')}
                  </Typography>
                  {priorityLoading ? <DefaultSpinner color='#7B7B7B' /> : null}
                </XStack>
                <Controller
                  name='priority'
                  control={control}
                  render={({ field: { onChange, value } }) => {
                    return (
                      <XStack ai='center' gap='$8'>
                        {priorityList?.map(val => (
                          <XStack
                            f={1}
                            p='$8'
                            gap='$8'
                            key={val.value}
                            bw='$1'
                            boc={
                              val.value === '1'
                                ? '#D21E02'
                                : val.value === '2'
                                ? '#FA9D39'
                                : '#028013'
                            }
                            br='$2'
                            bg={
                              val.value === '1'
                                ? `rgba(210,20,2,${
                                    +val.value === value ? '1' : '0.1'
                                  })`
                                : val.value === '2'
                                ? `rgba(250,157,57,${
                                    +val.value === value ? '1' : '0.1'
                                  })`
                                : `rgba(2,129,19,${
                                    +val.value === value ? '1' : '0.1'
                                  })`
                            }
                            onPress={() => {
                              onChange(+val.value);
                            }}
                          >
                            <PriorityFlagIconSvg
                              filled={value === +val.value}
                              color={
                                value === +val.value
                                  ? 'white'
                                  : val.value === '1'
                                  ? '#D21E02'
                                  : val.value === '2'
                                  ? '#FA9D39'
                                  : '#028013'
                              }
                            />
                            <Typography
                              $lgMobiles={{ fontSize: '$12' }}
                              size='$11'
                              medium={+val.value === value}
                              col={
                                value === +val.value
                                  ? 'white'
                                  : val.value === '1'
                                  ? '#D21E02'
                                  : val.value === '2'
                                  ? '#FA9D39'
                                  : '#028013'
                              }
                            >
                              {val.label}
                            </Typography>
                          </XStack>
                        ))}
                      </XStack>
                    );
                  }}
                />
              </YStack>
              <RHFFieldWithMic
                micLanguage={micLanguage}
                name='title'
                label={t('task.title')}
                LabelProps={{ size: '$14', color: '#7B7B7B' }}
                placeholder={t('task.enterTitle')}
                ContainerProps={{ mb: '$16' }}
                isListening={listening}
                onMicActive={() => {
                  setListening(true);
                }}
                onMicDeActive={() => {
                  setListening(false);
                }}
              />
              <RHFFieldWithMic
                micLanguage={micLanguage}
                name='action'
                label={t('task.action')}
                fontSize='$16'
                placeholder={t('task.enterText')}
                LabelProps={{ size: '$14', color: '#7B7B7B' }}
                ContainerProps={{ mb: '$16' }}
                numberOfLines={5}
                isMultiline
                isListening={listening}
                onMicActive={() => {
                  setListening(true);
                }}
                onMicDeActive={() => {
                  setListening(false);
                }}
              />

              <RHFDateField
                name='dueDate'
                label={t('task.dueDate')}
                endIcon={<OutlineDateCalendar color='#00A2A0' />}
                placeholder={t('task.selectDate')}
                LabelProps={{ size: '$14', color: '#7B7B7B' }}
                ContainerProps={{ mb: '$16' }}
                pickerProps={{ minimumDate: new Date() }}
              />
              <XStack gap='$16' mb='$20'>
                <Controller
                  name='sendCopy'
                  control={control}
                  render={({ field: { onChange, value } }) => {
                    return (
                      <XStack ai='center' gap='$8' mb='$16'>
                        <Checkbox
                          w='$24'
                          h='$24'
                          checked={value}
                          onCheckedChange={val => {
                            onChange(val);
                          }}
                        />
                        <Typography size='$12'>{t('task.sendToMe')}</Typography>
                      </XStack>
                    );
                  }}
                />
              </XStack>
              <XStack gap='$16' flexWrap='wrap' mb='$20' ai='center'>
                <ImageAndDocPicker
                  key={requestType}
                  multiple
                  disabled={isLoading || attachmentLoading}
                  onSuccess={async (assets, variant) => {
                    for (const asset of assets) {
                      if (!!asset) {
                        let newFile: IFile;
                        if (variant === 'image') {
                          const newAsset = asset as ImagePickerAsset;
                          newFile = {
                            uri: newAsset?.uri as string,
                            type: mime.getType(
                              newAsset?.fileName as string
                            ) as string,
                            name: newAsset.fileName as string,
                          };
                        } else {
                          const newAsset = asset as DocumentPickerAsset;
                          newFile = {
                            uri: newAsset?.uri as string,
                            type: mime.getType(
                              newAsset?.name as string
                            ) as string,
                            name: newAsset.name as string,
                          };
                        }
                        setFiles(prevState => [...prevState, newFile]);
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
                {files.map((file, idx) => (
                  <XStack
                    key={idx}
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
                      onPress={() => {
                        setFiles(reject(files, (o, i) => i === idx));
                      }}
                    >
                      <DeleteFileIconSvg />
                    </XStack>
                    <RenderFileIcon fileType={file.type} />
                  </XStack>
                ))}
              </XStack>
            </YStack>

            {/* only for project management */}

            <YStack display={requestType === 2 ? 'none' : 'flex'}>
              <TextField
                startIcon={<MicroPhoneIconSvg />}
                LabelProps={{ size: '$14', color: '#7B7B7B' }}
                // label={t('task.micLanguage')}
                value={micLanguage === 'ar' ? 'العربية' : 'English'}
                disabled
                ContainerProps={{ mb: '$16' }}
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
                    borderColor={micLanguage === 'en' ? '$primary' : '#FA9D39'}
                  />
                }
              />
              <YStack mb='$16' gap='$8'>
                <XStack ai='center' gap='$10'>
                  <Typography size='$14' color='#7B7B7B'>
                    {t('task.priority')}
                  </Typography>
                  {priorityLoading ? <DefaultSpinner color='#7B7B7B' /> : null}
                </XStack>
                <Controller
                  name='priority'
                  control={control}
                  render={({ field: { onChange, value } }) => {
                    return (
                      <XStack ai='center' gap='$8'>
                        {priorityList?.map(val => (
                          <XStack
                            f={1}
                            p='$8'
                            gap='$8'
                            key={val.value}
                            bw='$1'
                            boc={
                              val.value === '1'
                                ? '#D21E02'
                                : val.value === '2'
                                ? '#FA9D39'
                                : '#028013'
                            }
                            br='$2'
                            bg={
                              val.value === '1'
                                ? `rgba(210,20,2,${
                                    +val.value === value ? '1' : '0.1'
                                  })`
                                : val.value === '2'
                                ? `rgba(250,157,57,${
                                    +val.value === value ? '1' : '0.1'
                                  })`
                                : `rgba(2,129,19,${
                                    +val.value === value ? '1' : '0.1'
                                  })`
                            }
                            onPress={() => {
                              onChange(+val.value);
                            }}
                          >
                            <PriorityFlagIconSvg
                              filled={value === +val.value}
                              color={
                                value === +val.value
                                  ? 'white'
                                  : val.value === '1'
                                  ? '#D21E02'
                                  : val.value === '2'
                                  ? '#FA9D39'
                                  : '#028013'
                              }
                            />
                            <Typography
                              $lgMobiles={{ fontSize: '$12' }}
                              size='$11'
                              medium={+val.value === value}
                              col={
                                value === +val.value
                                  ? 'white'
                                  : val.value === '1'
                                  ? '#D21E02'
                                  : val.value === '2'
                                  ? '#FA9D39'
                                  : '#028013'
                              }
                            >
                              {val.label}
                            </Typography>
                          </XStack>
                        ))}
                      </XStack>
                    );
                  }}
                />
              </YStack>
              <RHFFieldWithMic
                micLanguage={micLanguage}
                name='title'
                label={t('task.title')}
                LabelProps={{ size: '$14', color: '#7B7B7B' }}
                placeholder={t('task.enterTitle')}
                ContainerProps={{ mb: '$16' }}
                isListening={listening}
                onMicActive={() => {
                  setListening(true);
                }}
                onMicDeActive={() => {
                  setListening(false);
                }}
              />
              <RHFFieldWithMic
                micLanguage={micLanguage}
                name='action'
                label={t('task.action')}
                fontSize='$16'
                placeholder={t('task.enterText')}
                LabelProps={{ size: '$14', color: '#7B7B7B' }}
                ContainerProps={{ mb: '$16' }}
                numberOfLines={5}
                isMultiline
                isListening={listening}
                onMicActive={() => {
                  setListening(true);
                }}
                onMicDeActive={() => {
                  setListening(false);
                }}
              />

              {requestType === 1 && (
                <RHFSelectField
                  name='assigneeToId'
                  label={t('home.assignedTo')}
                  LabelProps={{ size: '$14', color: '#7B7B7B' }}
                  placeholder={t('task.select')}
                  optionWindowTitle={t('task.select')}
                  options={taskAssigneeList}
                  ContainerProps={{ mb: '$16' }}
                  isLoading={assigneeLoading}
                  hasSearch
                />
              )}

              <RHFDateField
                name='dueDate'
                label={t('task.dueDate')}
                endIcon={<OutlineDateCalendar color='#00A2A0' />}
                placeholder={t('task.selectDate')}
                LabelProps={{ size: '$14', color: '#7B7B7B' }}
                ContainerProps={{ mb: '$16' }}
                pickerProps={{ minimumDate: new Date() }}
                showTodayTomorrowCheckBoxes
              />
              <XStack gap='$16' mb='$20'>
                {requestType === 1 && (
                  <Controller
                    name='confidential'
                    control={control}
                    render={({ field: { onChange, value } }) => {
                      return (
                        <XStack ai='center' gap='$8' mb='$16'>
                          <Checkbox
                            w='$24'
                            h='$24'
                            checked={value}
                            onCheckedChange={val => {
                              onChange(val);
                            }}
                          />
                          <Typography size='$12'>
                            {t('task.confidential')}
                          </Typography>
                        </XStack>
                      );
                    }}
                  />
                )}
                <Controller
                  name='sendCopy'
                  control={control}
                  render={({ field: { onChange, value } }) => {
                    return (
                      <XStack ai='center' gap='$8' mb='$16'>
                        <Checkbox
                          w='$24'
                          h='$24'
                          checked={value}
                          onCheckedChange={val => {
                            onChange(val);
                          }}
                        />
                        <Typography size='$12'>{t('task.sendToMe')}</Typography>
                      </XStack>
                    );
                  }}
                />
              </XStack>
              <XStack gap='$16' flexWrap='wrap' mb='$20' ai='center'>
                <ImageAndDocPicker
                  key={requestType}
                  multiple
                  disabled={isLoading || attachmentLoading}
                  onSuccess={async (assets, variant) => {
                    for (const asset of assets) {
                      if (!!asset) {
                        let newFile: IFile;
                        if (variant === 'image') {
                          const newAsset = asset as ImagePickerAsset;
                          newFile = {
                            uri: newAsset?.uri as string,
                            type: mime.getType(
                              newAsset?.fileName as string
                            ) as string,
                            name: newAsset.fileName as string,
                          };
                        } else {
                          const newAsset = asset as DocumentPickerAsset;
                          newFile = {
                            uri: newAsset?.uri as string,
                            type: mime.getType(
                              newAsset?.name as string
                            ) as string,
                            name: newAsset.name as string,
                          };
                        }
                        setFiles(prevState => [...prevState, newFile]);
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
                {files.map((file, idx) => (
                  <XStack
                    key={idx}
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
                      onPress={() => {
                        setFiles(reject(files, (o, i) => i === idx));
                      }}
                    >
                      <DeleteFileIconSvg />
                    </XStack>
                    <RenderFileIcon fileType={file.type} />
                  </XStack>
                ))}
              </XStack>
            </YStack>
          </KeyboardAwareScrollView>
          <YStack mb='$16'>
            <FormSubmitter>
              <Button fullWidth isLoading={isLoading}>
                {t('common.submit')}
              </Button>
            </FormSubmitter>
          </YStack>
        </FormProvider>
      </YStack>
    </YStack>
  );
};

export default AddRequest;
