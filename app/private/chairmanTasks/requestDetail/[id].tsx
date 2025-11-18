import BottomSheet from '@gorhom/bottom-sheet';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AssignIcon,
  AttachedIcon,
  CalenderIcon,
  ChevronDownIconSvg,
  CompleteArrowIcon,
  DelayIcon,
  InProgressArrowIcon,
  LevelCupIcon,
  MessageIcon,
  MicroPhoneIconSvg,
  PriorityFlagIconSvg,
  ScheduleIconSmSvg,
  TaskLockIconSvg,
} from 'assets/icons';
import axios from 'axios';
import ChairmanTaskCommentsSheet from 'components/chairmanTask/ChairmanTaskCommentsSheet';
import ChairmanTaskAttachmentsSheet from 'components/chairmanTask/ChairmanTasksAttachmentsSheet';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import RHFFieldWithMic from 'components/hook-form/RHFFieldWithMic';
import RHFSelectField from 'components/hook-form/RHFSelectField';
import { router, useLocalSearchParams } from 'expo-router';
import useChairmanTaskAssigneeList from 'hooks/useChairmanTaskAssigneeList';
import useChairmanTaskStepActions from 'hooks/useChairmanTaskStepActions';
import { find, isEmpty } from 'lodash';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import mime from 'mime';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Toast } from 'react-native-toast-notifications';
import { XStack, YStack } from 'tamagui';
import { useDynamicUpdateChairmanTaskSchema } from 'types & schemas/chairmanTasks/chairmanTasks.schemas';
import {
  IChairmanTaskDetail,
  IUpdateChairmanTaskFormType,
} from 'types & schemas/chairmanTasks/chairmanTasks.types';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Button from 'ui/button';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import LoaderComponent from 'ui/general/LoaderComponent';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography from 'ui/typography';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import i18n from 'utils/i18n';
import TextField from 'ui/forms/TextField';
import Switch from 'ui/forms/Switch';
import ChairmanTaskMeetingDetail from 'components/chairmanTask/ChairmanTaskMeetingDetail';
import ImageAndDocPicker from 'ui/general/ImageAndDocPicker';
import { ImagePickerAsset } from 'expo-image-picker';
import { DocumentPickerAsset } from 'expo-document-picker';
import dMoment from 'utils/dMoment.utils';
import SelectEmiratiUserSheet from 'components/chairmanTask/SelectEmiratiUsersSheet';
import DivisionOpinionAndRecommendationSection from 'components/chairmanTask/DivisionOpinionAndRecommendationSection';
import ChairmanTaskChannelDetail from 'components/chairmanTask/ChairmanTaskChannelDetail';
import OpinionAndRecommendationSection from 'components/chairmanTask/OpinionAndRecommendationSection';

type IParamsType = {
  id: string;
};

const requestDetail = () => {
  const { top, bottom } = useSafeAreaInsets();
  const { id } = useLocalSearchParams<IParamsType>();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const commentBottomSheetRef = useRef<BottomSheet>(null);
  const emiratiSheetRef = useRef<BottomSheet>(null);
  const queryClient = useQueryClient();

  const [t] = useTranslation();

  const [isAssigneeRequired, setIsAssigneeRequired] = useState(false);
  const [technicalFeedbackRequired, setTechnicalFeedbackRequired] =
    useState(false);
  const [levelOneOpinionRequired, setLevelOneOpinionRequired] = useState(false);
  const [emiratiAssignedToName, setEmiratiAssignedToName] = useState('');
  const [micLanguage, setMicLanguage] = useState(
    i18n.language === 'ar' ? 'ar' : 'en'
  );
  const [listening, setListening] = useState(false);

  const {
    data: taskDetail,
    isLoading,
    isRefetching,
  } = useQuery({
    queryKey: ['chairmanOffice/request/details', id],
    queryFn: async () =>
      axios.get(`/v1/chairmanOffice/request/details?requestId=${id}`),
    select: (res: AxiosApiResponse<IChairmanTaskDetail[]>) =>
      res?.data?.result?.length > 0 ? res?.data?.result[0] : null,
    enabled: !!id,
  });

  const {
    actionsList,
    actionsListDropDown,
    isLoading: actionLoading,
  } = useChairmanTaskStepActions(taskDetail?.currentStep?.stepId as number);
  const { taskAssigneeList, isLoading: assigneeLoading } =
    useChairmanTaskAssigneeList({
      requestTypeId: taskDetail?.requestType as number,
      stepId: taskDetail?.currentStep?.stepId,
    });

  const schema = useDynamicUpdateChairmanTaskSchema(
    isAssigneeRequired,
    technicalFeedbackRequired,
    levelOneOpinionRequired
  );

  const methods = useForm<IUpdateChairmanTaskFormType>({
    resolver: zodResolver(schema),
    defaultValues: {
      actionId: '',
      assigneeToId: '',
      feedback: '',
      technicalOpinion: '',
      technicalOpinionLevel1: '',
    },
  });
  const { handleSubmit, watch, reset, setValue, control } = methods;

  const actionId = watch('actionId');

  const action = find(actionsList ?? [], { actionId: +actionId });

  const { mutate: updateRequest, isPending: updateLoading } = useMutation({
    mutationKey: ['chairmanOffice/update'],
    mutationFn: (body: IUpdateChairmanTaskFormType) =>
      axios.post(`/v1/chairmanOffice/update`, {
        id: taskDetail?.requestId,
        title: taskDetail?.title,
        ...body,
      }),
    onSuccess: (res: AxiosApiResponse<boolean>) => {
      if (res.data.status) {
        reset({
          actionId: '',
          assigneeToId: '',
          feedback: '',
          technicalOpinion: '',
          technicalOpinionLevel1: '',
        });
        setEmiratiAssignedToName('');
        queryClient.invalidateQueries({
          queryKey: ['chairmanOffice/count'],
        });
        queryClient.invalidateQueries({
          queryKey: ['chairmanOffice/list'],
        });
        queryClient.invalidateQueries({
          queryKey: [
            'chairmanOffice/request/feedback',
            taskDetail?.requestType,
          ],
        });
        router.back();
        Toast.show(t('toast.taskUpdatedSuccessfully'), {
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

  const { mutateAsync: uploadAttachment, isPending: attachmentLoading } =
    useMutation({
      mutationKey: ['chairmanOffice/attachment/upload'],
      mutationFn: (body: any) =>
        axios.post(
          `/v1/chairmanOffice/attachment/upload?requestId=${taskDetail?.requestId}&stepId=${taskDetail?.currentStep?.stepId}`,
          body,
          {
            headers: {
              'content-type': 'multipart/form-data',
            },
          }
        ),
      onSuccess: (res: AxiosApiResponse<unknown>) => {
        if (res.data.status) {
          queryClient.invalidateQueries({
            queryKey: [
              'chairmanOffice/request/attachments',
              +id,
              taskDetail?.currentStep?.stepId,
            ],
          });
        } else {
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

  const onSubmit = (data: IUpdateChairmanTaskFormType) => {
    updateRequest(data);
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
    <YStack f={1} pt={top} pb={bottom} bg={'white'}>
      <PrimaryHeader hasBackBtn title={t('task.requestDetails')} />
      <LoaderComponent
        isLoading={isRefetching || isLoading}
        hasData={!isEmpty(taskDetail)}
        LoadingSkeletons={
          <YStack px='$16' pt='$16'>
            <CustomSkeleton height={220} width='100%' borderRadius={12} />
            <CustomSkeleton height={120} width='100%' borderRadius={10} />
            <CustomSkeleton height={20} width='100%' borderRadius={10} />
            <CustomSkeleton height={20} width='100%' borderRadius={10} />
            <CustomSkeleton height={20} width='100%' borderRadius={10} />
            <CustomSkeleton height={20} width='100%' borderRadius={10} />
          </YStack>
        }
      >
        <YStack px='$16' pt='$16' f={1}>
          <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
            <KeyboardAwareScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ flexGrow: 1 }}
              style={{ flex: 1, marginBottom: 15 }}
            >
              <YStack mb='$16'>
                {!!taskDetail?.primaryAssignee ? (
                  <YStack gap='$16'>
                    <XStack f={1} ai={'center'} gap='$10'>
                      <AssignIcon />
                      <YStack f={1}>
                        <Typography size={'$12'} color={'#899B9B'}>
                          {taskDetail?.requestType === 1
                            ? t('home.assignedTo')
                            : t('task.mainAssignee')}
                        </Typography>
                        <Typography size={'$14'} medium>
                          {taskDetail?.primaryAssignee?.userNameEn}
                        </Typography>
                      </YStack>
                    </XStack>
                  </YStack>
                ) : null}

                {!!taskDetail?.currentAssignee &&
                taskDetail?.requestType !== 1 ? (
                  <YStack gap='$16'>
                    <XStack f={1} ai={'center'} mt={'$10'} gap='$10'>
                      <AssignIcon />
                      <YStack f={1}>
                        <Typography size={'$12'} color={'#899B9B'}>
                          {t('task.currentAssignee')}
                        </Typography>
                        <Typography size={'$14'} medium>
                          {taskDetail?.currentAssignee?.userNameEn}
                        </Typography>
                      </YStack>
                    </XStack>
                  </YStack>
                ) : null}

                {taskDetail?.currentStep?.level &&
                taskDetail?.requestType !== 1 ? (
                  <YStack gap='$16'>
                    <XStack ai={'center'} mt={'$10'} gap='$10'>
                      <LevelCupIcon />
                      <YStack>
                        <Typography size={'$12'} color={'#899B9B'}>
                          {t('task.level')}
                        </Typography>
                        <Typography size={'$14'} medium>
                          {taskDetail?.currentStep?.level}
                        </Typography>
                      </YStack>
                    </XStack>
                  </YStack>
                ) : null}

                <XStack ai={'center'} mt={'$10'} jc={'space-between'}>
                  {taskDetail?.createdOn ? (
                    <XStack ai={'center'} gap={'$10'}>
                      <CalenderIcon />
                      <YStack>
                        <Typography size={'$12'} color={'#899B9B'}>
                          {t('task.creationDate')}
                        </Typography>
                        <Typography size={'$14'} medium>
                          {dMoment(taskDetail?.createdOn).format('DD MMM YYYY')}
                        </Typography>
                      </YStack>
                    </XStack>
                  ) : null}
                  {taskDetail?.dueDate ? (
                    <XStack ai={'center'} gap={'$10'}>
                      <CalenderIcon />
                      <YStack>
                        <Typography size={'$12'} color={'#899B9B'}>
                          {t('task.dueDate')}
                        </Typography>
                        <Typography size={'$14'} medium>
                          {dMoment(taskDetail?.dueDate).format('DD MMM YYYY')}
                        </Typography>
                      </YStack>
                    </XStack>
                  ) : null}
                </XStack>
              </YStack>

              {/* <XStack ai={'center'} jc={'space-between'}>
                <Typography size={'$18'} medium color='#0E0E0E'>
                  {taskDetail?.requestType === 1
                    ? t('task.taskManagement')
                    : t('task.emiratiAffairs')}
                </Typography>
                {taskDetail?.confidential ? (
                  <XStack
                    bw={'$1'}
                    boc={'#E7E7E7'}
                    br={'$13'}
                    px={'$13'}
                    py={'$6'}
                    bg={'#F7F7F7'}
                    gap='$10'
                    ai='center'
                  >
                    <TaskLockIconSvg />
                    <Typography size={'$14'} medium color={'#6E6E6E'}>
                      {t('task.confidential')}
                    </Typography>
                  </XStack>
                ) : null}
              </XStack> */}

              <YStack
                bw={'$1'}
                mt={'$8'}
                boc='#F8F8F8'
                bg='#F8F8F8'
                btlr='$3'
                btrr='$3'
                py='$12'
                px='$16'
              >
                <XStack f={1} jc='space-between'>
                  <Typography f={1} size={'$16'} medium mb='$4'>
                    {taskDetail?.title}
                  </Typography>
                  <XStack
                    maxHeight={'$25'}
                    py='$3'
                    px='$14'
                    gap='$6'
                    bw='$1'
                    boc={
                      taskDetail?.priority?.id === 1
                        ? '#D21E02'
                        : taskDetail?.priority?.id === 2
                        ? '#FA9D39'
                        : '#028013'
                    }
                    br='$10'
                    bg={
                      taskDetail?.priority?.id === 1
                        ? `#FFE8E4`
                        : taskDetail?.priority?.id === 2
                        ? `#FFEEDC`
                        : `#E2FFE6`
                    }
                  >
                    <PriorityFlagIconSvg
                      color={
                        taskDetail?.priority?.id === 1
                          ? '#D21E02'
                          : taskDetail?.priority?.id === 2
                          ? '#FA9D39'
                          : '#028013'
                      }
                    />
                    <Typography
                      $lgMobiles={{ fontSize: '$12' }}
                      size='$11'
                      medium
                      col={
                        taskDetail?.priority?.id === 1
                          ? '#D21E02'
                          : taskDetail?.priority?.id === 2
                          ? '#FA9D39'
                          : '#028013'
                      }
                    >
                      {taskDetail?.priority?.priorityEn}
                    </Typography>
                  </XStack>
                </XStack>
              </YStack>

              <YStack
                bw={'$1'}
                mt={'$2'}
                boc='#F8F8F8'
                bg='#F8F8F8'
                bblr='$3'
                bbrr='$3'
                py='$24'
                px='$16'
              >
                <Typography size='$14' color='#5B5B5B' mb='$16'>
                  {taskDetail?.action}
                </Typography>

                <YStack>
                  <XStack ai={'center'} gap={'$10'} mb='$16'>
                    <AttachedIcon />
                    <YStack f={1}>
                      <XStack jc='space-between'>
                        <Typography size={'$12'} color={'#899B9B'} mb='$5'>
                          {t('task.attached')}
                        </Typography>

                        <XStack ai='center' gap='$6'>
                          <XStack
                            px='$12'
                            py='$2'
                            bw='$1'
                            boc='$primary'
                            br='$6'
                            bg='$primary'
                            onPress={() => {
                              bottomSheetRef.current?.expand();
                            }}
                          >
                            <Typography size='$12' color='#fff' medium>
                              {t('task.viewAll')}
                            </Typography>
                          </XStack>
                        </XStack>
                      </XStack>
                    </YStack>
                  </XStack>
                </YStack>

                <XStack ai='center' gap='$6'>
                  <XStack
                    py='$3'
                    px='$14'
                    gap='$6'
                    bw='$1'
                    boc={
                      taskDetail?.status?.id === 1
                        ? '#FA9D39'
                        : taskDetail?.status?.id === 3
                        ? '#D21E02'
                        : '#028013'
                    }
                    br='$10'
                    bg={
                      taskDetail?.status?.id === 1
                        ? `#FFEEDC`
                        : taskDetail?.status?.id === 3
                        ? `#FFE8E4`
                        : `#E2FFE6`
                    }
                  >
                    {taskDetail?.status?.id === 1 ? (
                      <InProgressArrowIcon />
                    ) : taskDetail?.status?.id === 3 ? (
                      <DelayIcon />
                    ) : (
                      <CompleteArrowIcon />
                    )}
                    <Typography
                      $lgMobiles={{ fontSize: '$12' }}
                      size='$11'
                      medium
                      col={
                        taskDetail?.status?.id === 1
                          ? '#FA9D39'
                          : taskDetail?.status?.id === 3
                          ? '#D21E02'
                          : '#028013'
                      }
                    >
                      {taskDetail?.status?.statusEn}
                    </Typography>
                  </XStack>
                  {taskDetail?.scheduled && (
                    <XStack
                      py='$3'
                      px='$14'
                      gap='$6'
                      bw='$1'
                      boc='#0722BE'
                      br='$10'
                      bg='#EDEFFF'
                      ai='center'
                    >
                      <ScheduleIconSmSvg />
                      <Typography
                        $lgMobiles={{ fontSize: '$12' }}
                        size='$11'
                        medium
                        col='#0722BE'
                      >
                        {t('task.scheduled')}
                      </Typography>
                    </XStack>
                  )}
                  {taskDetail?.confidential ? (
                    <XStack
                      bw={'$1'}
                      boc={'#E7E7E7'}
                      br={'$13'}
                      px={'$13'}
                      py={'$3'}
                      bg={'#F7F7F7'}
                      gap='$10'
                      ai='center'
                    >
                      <TaskLockIconSvg />
                      <Typography size={'$14'} medium color={'#6E6E6E'}>
                        {t('task.confidential')}
                      </Typography>
                    </XStack>
                  ) : null}
                </XStack>
              </YStack>

              <DivisionOpinionAndRecommendationSection
                taskDetail={taskDetail}
              />
              <OpinionAndRecommendationSection taskDetail={taskDetail} />
              <YStack pt='$25'>
                <ChairmanTaskChannelDetail taskDetail={taskDetail} />
              </YStack>

              <YStack
                mb={'$25'}
                boc={'#F8F8F8'}
                br={'$3'}
                bg={'#F8F8F8'}
                py='$16'
                px='$18'
              >
                {/* <YStack>
                      <XStack ai={'center'} gap={'$10'} mb='$16'>
                        <AttachedIcon />
                        <YStack>
                          <Typography size={'$12'} color={'#899B9B'} mb='$5'>
                            {t('task.attached')}
                          </Typography>
                          <XStack ai='center' gap='$6'>
                            <XStack
                              px='$12'
                              py='$2'
                              bw='$1'
                              boc='$primary'
                              br='$6'
                              bg='$primary'
                              onPress={() => {
                                bottomSheetRef.current?.expand();
                              }}
                            >
                              <Typography size='$12' color='#fff' medium>
                                {t('task.viewAll')}
                              </Typography>
                            </XStack>
                            {taskDetail?.toAction && (
                              <ImageAndDocPicker
                                multiple
                                disabled={attachmentLoading}
                                onSuccess={async (assets, variant) => {
                                  for (const asset of assets) {
                                    if (!!asset) {
                                      let newFile;
                                      if (variant === 'image') {
                                        const newAsset =
                                          asset as ImagePickerAsset;
                                        newFile = {
                                          uri: newAsset?.uri as string,
                                          type: mime.getType(
                                            newAsset?.fileName as string
                                          ),
                                          name: newAsset.fileName as string,
                                        };
                                      } else {
                                        const newAsset =
                                          asset as DocumentPickerAsset;
                                        newFile = {
                                          uri: newAsset?.uri as string,
                                          type: mime.getType(
                                            newAsset?.name as string
                                          ),
                                          name: newAsset.name as string,
                                        };
                                      }
                                      const formData = new FormData();
                                      formData?.append('file', newFile as any);
                                      await uploadAttachment(formData);
                                    }
                                  }
                                  queryClient.invalidateQueries({
                                    queryKey: [
                                      'chairmanOffice/request/attachments',
                                      +id,
                                      taskDetail?.currentStep?.stepId,
                                    ],
                                  });
                                  Toast.show(
                                    t('toast.attachmentUploadedSuccessfully'),
                                    {
                                      type: 'success',
                                    }
                                  );
                                }}
                              >
                                <XStack
                                  ai='center'
                                  px='$12'
                                  py='$2'
                                  bw='$1'
                                  boc='$primary'
                                  br='$6'
                                  bg='#fff'
                                >
                                  {attachmentLoading ? (
                                    <DefaultSpinner size={16} />
                                  ) : null}
                                  <Typography
                                    size='$12'
                                    color='$primary'
                                    medium
                                  >
                                    {t('task.upload')}
                                  </Typography>
                                </XStack>
                              </ImageAndDocPicker>
                            )}
                          </XStack>
                        </YStack>
                      </XStack>
                    </YStack> */}
                <XStack ai={'center'} gap={'$10'}>
                  <MessageIcon />
                  <YStack f={1}>
                    <XStack jc='space-between'>
                      <Typography size='$12' color='#899B9B' mb='$5'>
                        {t('task.comments')}
                      </Typography>
                      <XStack
                        px='$12'
                        py='$2'
                        bw='$1'
                        boc='$primary'
                        br='$6'
                        bg='$primary'
                        onPress={() => {
                          commentBottomSheetRef.current?.expand();
                        }}
                      >
                        <Typography size='$12' color='#fff' medium>
                          {t('task.viewAll')}
                        </Typography>
                      </XStack>
                    </XStack>
                  </YStack>
                </XStack>
              </YStack>

              {taskDetail?.toAction && (
                <YStack
                  bw='$1'
                  boc={'#F8F8F8'}
                  br={'$3'}
                  bg={'#F8F8F8'}
                  py='$20'
                  px='$18'
                  f={1}
                >
                  <Typography size='$16' medium col='#000' mb='$17'>
                    {t('task.submitResponse')}
                  </Typography>

                  <YStack f={1} pt='$0'>
                    {taskDetail?.toAction && (
                      <>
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
                        <RHFSelectField
                          name='actionId'
                          label={t('task.updateTask')}
                          LabelProps={{ size: '$14' }}
                          placeholder={t('task.select')}
                          optionWindowTitle={t('task.select')}
                          options={actionsListDropDown}
                          isLoading={actionLoading}
                          onChange={val => {
                            const newAction = find(actionsList ?? [], {
                              actionId: +val,
                            });
                            if (!!newAction) {
                              setIsAssigneeRequired(newAction?.showAssignedTo);
                              setTechnicalFeedbackRequired(
                                newAction?.showTechnicalOpinion
                              );
                              setLevelOneOpinionRequired(
                                newAction?.showFromDivision
                              );
                              if (!newAction?.showAssignedTo) {
                                setValue('assigneeToId', '', {
                                  shouldDirty: true,
                                });
                                setEmiratiAssignedToName('');
                              }
                              if (!newAction?.showTechnicalOpinion) {
                                setValue('technicalOpinion', '', {
                                  shouldDirty: true,
                                });
                              }
                              if (!newAction?.showFromDivision) {
                                setValue('technicalOpinionLevel1', '', {
                                  shouldDirty: true,
                                });
                              }
                            }
                          }}
                          ContainerProps={{ mb: '$20' }}
                        />
                        {action && action?.showAssignedTo ? (
                          <>
                            {taskDetail?.requestType === 1 ? (
                              <RHFSelectField
                                name='assigneeToId'
                                label={t('task.to')}
                                LabelProps={{ size: '$14' }}
                                placeholder={t('task.select')}
                                optionWindowTitle={t('task.select')}
                                options={taskAssigneeList}
                                isLoading={assigneeLoading}
                                hasSearch
                                ContainerProps={{ mb: '$20' }}
                              />
                            ) : (
                              <Controller
                                control={control}
                                name='assigneeToId'
                                render={({ field, fieldState: { error } }) => (
                                  <YStack width='100%' mb='$20'>
                                    <XStack ai='flex-start'>
                                      <Typography size='$14' medium mb='$8'>
                                        {t('task.to')}
                                      </Typography>
                                    </XStack>
                                    <XStack
                                      onPress={() => {
                                        emiratiSheetRef?.current?.expand();
                                      }}
                                      w='100%'
                                      bw='$1'
                                      br='$3'
                                      boc={!!error ? 'red' : '#D9D9D9'}
                                      bg='#fff'
                                      ai='center'
                                      py='$6'
                                      h='$52'
                                      pl='$12'
                                      pr='$10'
                                    >
                                      <Typography
                                        numberOfLines={1}
                                        fontSize='$16'
                                        lineHeight='$20'
                                        color={
                                          field?.value ? '$primary' : '#595959'
                                        }
                                        flex={1}
                                      >
                                        {field?.value && !!emiratiAssignedToName
                                          ? emiratiAssignedToName ?? ''
                                          : t('task.select')}
                                      </Typography>
                                      <XStack
                                        alignItems='center'
                                        justifyContent='center'
                                        width={20}
                                      >
                                        <ChevronDownIconSvg />
                                      </XStack>
                                    </XStack>
                                    {!!error && !!error?.message && (
                                      <Typography
                                        col='red'
                                        fontSize='$12'
                                        ml='$10'
                                      >
                                        {t(error?.message)}
                                      </Typography>
                                    )}
                                    <SelectEmiratiUserSheet
                                      defaultSelectedUser={
                                        field?.value
                                          ? {
                                              id: +field?.value,
                                              name: emiratiAssignedToName,
                                            }
                                          : null
                                      }
                                      bottomSheetRef={emiratiSheetRef}
                                      onSelect={user => {
                                        field.onChange(`${user?.id}`);
                                        setEmiratiAssignedToName(user?.name);
                                        emiratiSheetRef.current?.close();
                                      }}
                                    />
                                  </YStack>
                                )}
                              />
                            )}
                          </>
                        ) : null}
                        {action && action?.showTechnicalOpinion ? (
                          <RHFFieldWithMic
                            micLanguage={micLanguage}
                            name='technicalOpinion'
                            label={t('task.technical_comments')}
                            placeholder={t('task.enterText')}
                            LabelProps={{ size: '$14' }}
                            ContainerProps={{ mb: '$20' }}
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
                        ) : null}
                        {action && action?.showFromDivision ? (
                          <RHFFieldWithMic
                            micLanguage={micLanguage}
                            name='technicalOpinionLevel1'
                            label={t('task.technical_comments')}
                            placeholder={t('task.enterText')}
                            LabelProps={{ size: '$14' }}
                            ContainerProps={{ mb: '$20' }}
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
                        ) : null}
                        <RHFFieldWithMic
                          micLanguage={micLanguage}
                          name='feedback'
                          label={
                            action &&
                            (action?.showTechnicalOpinion ||
                              action?.showFromDivision)
                              ? t('task.recommendation')
                              : taskDetail?.requestType === 1
                              ? t('task.details')
                              : t('task.comments')
                          }
                          placeholder={t('task.enterText')}
                          LabelProps={{ size: '$14' }}
                          ContainerProps={{ mb: '$20' }}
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
                      </>
                    )}

                    {taskDetail?.toAction && (
                      <YStack>
                        <XStack ai={'center'} gap={'$10'} mb='$16'>
                          <AttachedIcon />
                          <YStack f={1}>
                            <XStack justifyContent='space-between'>
                              <Typography
                                size={'$12'}
                                color={'#899B9B'}
                                mb='$5'
                              >
                                {t('task.attached')}
                              </Typography>
                              <XStack ai='center' gap='$6'>
                                {taskDetail?.toAction && (
                                  <ImageAndDocPicker
                                    multiple
                                    disabled={attachmentLoading}
                                    onSuccess={async (assets, variant) => {
                                      for (const asset of assets) {
                                        if (!!asset) {
                                          let newFile;
                                          if (variant === 'image') {
                                            const newAsset =
                                              asset as ImagePickerAsset;
                                            newFile = {
                                              uri: newAsset?.uri as string,
                                              type: mime.getType(
                                                newAsset?.fileName as string
                                              ),
                                              name: newAsset.fileName as string,
                                            };
                                          } else {
                                            const newAsset =
                                              asset as DocumentPickerAsset;
                                            newFile = {
                                              uri: newAsset?.uri as string,
                                              type: mime.getType(
                                                newAsset?.name as string
                                              ),
                                              name: newAsset.name as string,
                                            };
                                          }
                                          const formData = new FormData();
                                          formData?.append(
                                            'file',
                                            newFile as any
                                          );
                                          await uploadAttachment(formData);
                                        }
                                      }
                                      queryClient.invalidateQueries({
                                        queryKey: [
                                          'chairmanOffice/request/attachments',
                                          +id,
                                          taskDetail?.currentStep?.stepId,
                                        ],
                                      });
                                      Toast.show(
                                        t(
                                          'toast.attachmentUploadedSuccessfully'
                                        ),
                                        {
                                          type: 'success',
                                        }
                                      );
                                    }}
                                  >
                                    <XStack
                                      ai='center'
                                      px='$12'
                                      py='$2'
                                      bw='$1'
                                      boc='$primary'
                                      br='$6'
                                      bg='#fff'
                                    >
                                      {attachmentLoading ? (
                                        <DefaultSpinner size={16} />
                                      ) : null}
                                      <Typography
                                        size='$12'
                                        color='$primary'
                                        medium
                                      >
                                        {t('task.upload')}
                                      </Typography>
                                    </XStack>
                                  </ImageAndDocPicker>
                                )}
                              </XStack>
                            </XStack>
                          </YStack>
                        </XStack>
                      </YStack>
                    )}

                    <ChairmanTaskMeetingDetail taskDetail={taskDetail} />
                  </YStack>
                </YStack>
              )}
            </KeyboardAwareScrollView>
            {taskDetail?.toAction && (
              <YStack>
                <FormSubmitter>
                  <Button fullWidth isLoading={updateLoading}>
                    {t('task.performAction')}
                  </Button>
                </FormSubmitter>
              </YStack>
            )}
          </FormProvider>
        </YStack>
      </LoaderComponent>
      <ChairmanTaskAttachmentsSheet
        requestId={+id}
        stepId={taskDetail?.currentStep?.stepId as number}
        bottomSheetRef={bottomSheetRef}
      />
      <ChairmanTaskCommentsSheet
        requestId={+id}
        bottomSheetRef={commentBottomSheetRef}
      />
    </YStack>
  );
};

export default requestDetail;
