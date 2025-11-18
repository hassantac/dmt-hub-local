import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AddNewAttachmentIconSVG,
  AssignToTeamIconScg,
  DeleteFileIconSvg,
  RedCalenderIconSVG,
  TaskEditIcon,
  TaskTopicIconSvg,
} from 'assets/icons';
import axios from 'axios';
import Comments from 'components/task/Comments';
import ViewHistory from 'components/task/ViewHistory';
import { useLocalSearchParams } from 'expo-router';
import { isEmpty } from 'lodash';
import { useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { Circle, Slider, XStack, YStack } from 'tamagui';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
  ICreatedBy,
} from 'types & schemas/common.types';
import {
  ITasksResponseType,
  ITaskTeamType,
  IUpdateTask,
} from 'types & schemas/task/task.types';
import Button from 'ui/button';
import AvatarImage from 'ui/general/AvatarImage';
import LoaderComponent from 'ui/general/LoaderComponent';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography, { TypographyText } from 'ui/typography';
import useDeepCompareEffect from 'hooks/useDeepCompareEffect';
import { Toast } from 'react-native-toast-notifications';
import useDebounce from 'react-use/lib/useDebounce';
import BottomSheet from '@gorhom/bottom-sheet';
import SelectUserSheet from 'components/task/SelectUserSheet';
import AddTaskComment from 'components/task/AddTaskComment';
import { I18nManager, Platform, ScrollView } from 'react-native';
import mime from 'mime';
import RenderFileIcon from 'ui/general/RenderFileIcon';
import useDownloadAttachment from 'hooks/useDownloadAttachment';
import { useTranslation } from 'react-i18next';
import { useAnimatedKeyboard, useAnimatedStyle } from 'react-native-reanimated';
import { AnimatedYStack } from 'components/AnimatedUIElements';
import TeamMemberSheet from 'components/task/TeamMembersSheet';
import IconButton from 'ui/general/IconButton';
import UpdateTaskDescriptionSheet from 'components/task/UpdateTaskDescriptionSheet';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import ImageAndDocPicker from 'ui/general/ImageAndDocPicker';
import { ImagePickerAsset } from 'expo-image-picker';
import { DocumentPickerAsset } from 'expo-document-picker';
import dMoment from 'utils/dMoment.utils';

type IActivityPerformingType =
  | 'task_completed'
  | 'update_due_date'
  | 'update_assign_to'
  | 'update_progress'
  | 'update_description'
  | '';

const TaskDetail = () => {
  const { top, bottom } = useSafeAreaInsets();
  const scrollRef = useRef(null);
  const bottomSheetRef = useRef<BottomSheet>(null);
  const teamBottomSheetRef = useRef<BottomSheet>(null);
  const descriptionBottomSheetRef = useRef<BottomSheet>(null);
  const queryClient = useQueryClient();
  const keyboard = useAnimatedKeyboard();

  const { id } = useLocalSearchParams();

  const [progress, setProgress] = useState<number[]>([]);
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [assignTo, setAssignTo] = useState<ICreatedBy | null>(null);
  const [assignedTeam, setAssignedTeam] = useState<ITaskTeamType | null>(null);
  const [activityPerforming, setActivityPerforming] =
    useState<IActivityPerformingType>('');
  const [attachmentToDelete, setAttachmentToDelete] = useState<number | null>(
    null
  );

  const isInitialMount = useRef(true);
  const progressRef = useRef(progress);
  const [t] = useTranslation();

  const {
    data: taskDetail,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['taskManagement/task/fetchById', id],
    queryFn: async () =>
      axios.get(`/v1/taskManagement/task/fetchById?taskId=${id}`),
    select: (res: AxiosApiResponse<ITasksResponseType>) =>
      res?.data?.result?.taskManagementList[0],
    enabled: !!id,
  });

  useDeepCompareEffect(() => {
    if (taskDetail?.assignType?.code === '19_MY_DEPT') {
      if (taskDetail?.teams && taskDetail?.teams?.length > 0) {
        setAssignedTeam(taskDetail?.teams[0] as ITaskTeamType);
        setAssignTo(null);
      }
    } else {
      if (taskDetail?.taskMembers && taskDetail?.taskMembers?.length > 0) {
        setAssignTo(taskDetail?.taskMembers[0] as ICreatedBy);
        setAssignedTeam(null);
      }
    }

    const newProgress = [taskDetail?.completedPercentage || 0];
    setProgress(newProgress);
    progressRef.current = newProgress;
    isInitialMount.current = false;
  }, [taskDetail]);

  const { mutate: updateTask, isPending: updateLoading } = useMutation({
    mutationKey: ['taskManagement/task/update'],
    mutationFn: (body: IUpdateTask) =>
      axios.post(`/v1/taskManagement/task/update`, body),
    onSuccess: (res: AxiosApiResponse<unknown>) => {
      if (res.data.status) {
        Toast.show(t('toast.taskUpdatedSuccessfully'), { type: 'success' });
        refetch();
        if (activityPerforming === 'update_assign_to') {
          bottomSheetRef.current?.close();
        }
        queryClient.invalidateQueries({
          queryKey: ['taskManagement/task/history/list', +id!],
        });
        queryClient.invalidateQueries({
          queryKey: ['taskManagement/task/search'],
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
    onSettled: () => {
      setActivityPerforming('');
    },
  });

  useDebounce(
    () => {
      if (!isInitialMount.current && progress !== progressRef.current) {
        setActivityPerforming('update_progress');
        updateTask({
          taskId: +id!,
          completedPercentage: progress[0],
          activityType: 3,
        });
        progressRef.current = progress;
      }
    },
    600,
    [progress[0]]
  );

  const { mutate: uploadAttachment, isPending: attachmentLoading } =
    useMutation({
      mutationKey: ['taskManagement/attachment/upload'],
      mutationFn: (body: any) =>
        axios.post(`/v1/taskManagement/attachment/upload?taskId=${id}`, body, {
          headers: {
            'content-type': 'multipart/form-data',
          },
        }),
      onSuccess: (res: AxiosApiResponse<unknown>) => {
        if (res.data.status) {
          Toast.show(t('toast.attachmentUploadedSuccessfully'), {
            type: 'success',
          });
          refetch();
          queryClient.invalidateQueries({
            queryKey: ['taskManagement/task/history/list', +id!],
          });
          queryClient.invalidateQueries({
            queryKey: ['taskManagement/task/search'],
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

  const { mutate: removeAttachment, isPending: removeAttachmentLoading } =
    useMutation({
      mutationKey: ['taskManagement/attachment/remove'],
      mutationFn: (body: { documentId: number; taskId: number }) =>
        axios.post(`/v1/taskManagement/attachment/remove`, body),
      onSuccess: (res: AxiosApiResponse<unknown>) => {
        if (res.data.status) {
          Toast.show(t('toast.attachmentRemovedSuccessfully'), {
            type: 'success',
          });
          refetch();
          queryClient.invalidateQueries({
            queryKey: ['taskManagement/task/history/list', +id!],
          });
          queryClient.invalidateQueries({
            queryKey: ['taskManagement/task/search'],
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
      onSettled: () => {
        setAttachmentToDelete(null);
      },
    });

  const { mutate: downloadAttachment, isPending: docDownloadLoading } =
    useDownloadAttachment();

  const animatedStyles = useAnimatedStyle(() => {
    return {
      paddingBottom: Boolean(keyboard.height.value > bottom)
        ? Platform.OS === 'ios'
          ? keyboard.height.value + 8
          : keyboard.height.value
        : bottom,
    };
  }, []);

  const assignedToTeam = taskDetail?.assignType?.code === '19_MY_DEPT';

  return (
    <AnimatedYStack f={1} style={animatedStyles} pt={top} bg='white'>
      <PrimaryHeader hasBackBtn title={t('home.tasksDetail')} />
      {isLoading ? (
        <>
          <YStack px='$16' mt='$15'>
            <CustomSkeleton height={20} width='70%' borderRadius={10} />
            <CustomSkeleton height={20} width='30%' borderRadius={10} />
          </YStack>
          <XStack gap='$16' px='$16' jc='space-between'>
            <CustomSkeleton height={84} width='48%' borderRadius={12} />
            <CustomSkeleton height={84} width='48%' borderRadius={12} />
          </XStack>
          <YStack px='$16'>
            <CustomSkeleton height={195} width='100%' borderRadius={12} />
            <CustomSkeleton height={195} width='100%' borderRadius={12} />
            <CustomSkeleton height={195} width='100%' borderRadius={12} />
          </YStack>
        </>
      ) : (
        <LoaderComponent isLoading={isLoading} hasData={!isEmpty(taskDetail)}>
          <ScrollView
            nestedScrollEnabled
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
          >
            <YStack f={1} px='$16'>
              <YStack ai={'flex-start'} mb='$10'>
                <Typography size='$16' medium>
                  {taskDetail?.taskName}
                </Typography>
              </YStack>
              {taskDetail?.underSecretaryTask ? (
                <YStack ai={'flex-start'} mb='$16'>
                  <XStack px='$20' py='$6' bg='#FCD3FF' br='$8' ai='center'>
                    <Typography size='$14' medium col='#533B55'>
                      {t('task.underSecretaryDirection')}
                    </Typography>
                  </XStack>
                </YStack>
              ) : null}
              {taskDetail?.ppctask ? (
                <YStack ai={'flex-start'} mb='$16'>
                  <XStack px='$20' py='$6' bg='#a9eaf1' br='$8' ai='center'>
                    <Typography size='$14' medium col='#533B55'>
                      {t('task.taskManagementPPC')}
                    </Typography>
                  </XStack>
                </YStack>
              ) : null}
              <XStack
                gap='$12'
                $lgMobiles={{
                  gap: '$16',
                }}
                jc='space-between'
                mb='$16'
              >
                <XStack
                  f={1}
                  br='$4'
                  p='$16'
                  py='$24'
                  bg='#F7F7F7'
                  pos='relative'
                  disabled={!taskDetail?.editable}
                  onPress={() => {
                    if (assignedToTeam) {
                      teamBottomSheetRef?.current?.expand();
                    } else {
                      bottomSheetRef.current?.expand();
                    }
                  }}
                >
                  {taskDetail?.editable && (
                    <IconButton
                      pos='absolute'
                      t='$8'
                      r='$8'
                      size='xSmall'
                      bg='#E7E7E7'
                      rounded
                      icon={TaskEditIcon}
                      onPress={ev => {
                        ev.stopPropagation();
                        bottomSheetRef.current?.expand();
                      }}
                    />
                  )}

                  {assignedToTeam ? (
                    <Circle
                      ai='center'
                      jc='center'
                      bg='#FDE6D1'
                      $lgMobiles={{
                        size: '$40',
                      }}
                      size='$30'
                    >
                      <AssignToTeamIconScg />
                    </Circle>
                  ) : (
                    <AvatarImage
                      $lgMobiles={{
                        size: '$40',
                      }}
                      size='$30'
                      docId={assignTo?.profileImage?.externalDocumentId}
                    />
                  )}
                  <YStack marginStart='$6' f={1} ai={'flex-start'}>
                    <Typography
                      size='$12'
                      $lgMobiles={{ fontSize: '$14' }}
                      col='#777777'
                    >
                      {t('home.assignedTo')}
                    </Typography>
                    <TypographyText
                      mt='$2'
                      fontSize='$12'
                      $lgMobiles={{ fontSize: '$14' }}
                      medium
                      numberOfLines={1}
                    >
                      {assignedToTeam
                        ? assignedTeam?.teamName
                        : assignTo?.userNameEn}
                    </TypographyText>
                  </YStack>
                </XStack>
                <XStack
                  f={1}
                  br='$4'
                  p='$16'
                  py='$24'
                  bg='#F7F7F7'
                  pos='relative'
                  disabled={!taskDetail?.editable}
                  onPress={() => setOpenDatePicker(true)}
                >
                  {taskDetail?.editable && (
                    <IconButton
                      pos='absolute'
                      t='$8'
                      r='$8'
                      size='xSmall'
                      bg='#E7E7E7'
                      rounded
                      icon={TaskEditIcon}
                    />
                  )}

                  <XStack>
                    <RedCalenderIconSVG />
                  </XStack>
                  <YStack marginStart='$6' ai={'flex-start'}>
                    <Typography
                      size='$12'
                      $lgMobiles={{ fontSize: '$14' }}
                      col='#777777'
                    >
                      {t('home.dueDate')}
                    </Typography>
                    {(activityPerforming === 'update_due_date' &&
                      updateLoading) ||
                    isLoading ? (
                      <DefaultSpinner />
                    ) : (
                      <Typography
                        mt='$2'
                        col='#E81818'
                        size='$12'
                        $lgMobiles={{ fontSize: '$14' }}
                        medium
                      >
                        {dMoment(taskDetail?.taskDueDate).format('DD MMM YYYY')}
                      </Typography>
                    )}
                  </YStack>
                </XStack>
              </XStack>
              {taskDetail?.topic?.topicNameEn ? (
                <XStack f={1} br='$4' p='$14' bg='#F7F7F7' gap='$8'>
                  <TaskTopicIconSvg />
                  <YStack f={1}>
                    <Typography size='$12' col='#7D7D7D' mb='$2'>
                      {t('task.topicName')}
                    </Typography>
                    <Typography size='$14' medium col='#000'>
                      {taskDetail?.topic?.topicNameEn}
                    </Typography>
                  </YStack>
                </XStack>
              ) : null}
              <YStack mt='$24'>
                <XStack ai='center' justifyContent='space-between'>
                  <Typography size='$16' col='#8A8A8A' medium>
                    {t('home.progress')}
                  </Typography>
                  <XStack ai='center' gap='$10'>
                    {activityPerforming === 'update_progress' &&
                    updateLoading ? (
                      <DefaultSpinner size={20} />
                    ) : null}
                    <Typography size='$14' col='#E52323' semiBold>
                      {`${progress || 0}%`}
                    </Typography>
                  </XStack>
                </XStack>

                <Slider
                  dir={I18nManager.isRTL ? 'rtl' : 'ltr'}
                  mt='$16'
                  size='$60'
                  disabled={
                    !taskDetail?.editable ||
                    (activityPerforming === 'update_progress' && updateLoading)
                  }
                  defaultValue={[0]}
                  max={100}
                  step={5}
                  value={progress}
                  onValueChange={val => {
                    setProgress(val);
                  }}
                  scaleX={I18nManager.isRTL ? -1 : 1}
                  width='100%'
                >
                  <Slider.Track bg='#FFDBC7'>
                    <Slider.TrackActive bg='#E52323' />
                  </Slider.Track>
                  {taskDetail?.editable && (
                    <Slider.Thumb
                      scaleX={I18nManager.isRTL ? -1 : 1}
                      x={I18nManager.isRTL ? -10 : -10}
                      marginStart={
                        Platform.OS === 'android' && progress[0] === 0
                          ? '$4'
                          : Platform.OS === 'android' && progress[0] === 100
                          ? '$-4'
                          : ''
                      }
                      circular
                      index={0}
                      size='$20'
                      bg='#E52323'
                      boc='white'
                    />
                  )}
                </Slider>
              </YStack>
              <YStack
                gap='$2'
                mt='$24'
                ai='flex-start'
                bg='#F8F8F8'
                px='$12'
                py='$18'
                br='$3'
              >
                <XStack w='100%' ai='center' jc='space-between' gap='$16'>
                  <Typography size='$12' col='#899B9B'>
                    {t('home.description')}
                  </Typography>
                  {taskDetail?.editable && (
                    <IconButton
                      size='xSmall'
                      bg='#E7E7E7'
                      rounded
                      icon={TaskEditIcon}
                      onPress={ev => {
                        ev.stopPropagation();
                        descriptionBottomSheetRef.current?.expand();
                      }}
                    />
                  )}
                </XStack>
                <Typography size='$13' col='#000'>
                  {taskDetail?.description}
                </Typography>
              </YStack>
              <YStack mt='$24'>
                <YStack ai={'flex-start'}>
                  <Typography size='$16' col='#8A8A8A' medium>
                    {t('home.attachment')}
                  </Typography>
                </YStack>

                <XStack mt='$16' gap='$8' flexWrap='wrap'>
                  {taskDetail?.documents?.map(val => (
                    <XStack
                      key={val.docId}
                      br='$3'
                      bg='#F7F7F7'
                      jc='center'
                      ai='center'
                      w='$92'
                      h='$84'
                      pos='relative'
                      onPress={() => {
                        setAttachmentToDelete(val.docId);
                        downloadAttachment(val.externalDocumentId);
                      }}
                    >
                      {val.docId === attachmentToDelete &&
                        (removeAttachmentLoading || docDownloadLoading) && (
                          <XStack
                            zi='$3'
                            pos='absolute'
                            t='$2'
                            b='$2'
                            l='$2'
                            r='$2'
                            bg='rgba(0,0,0,0.3)'
                            ai='center'
                            jc='center'
                            br='$4'
                          >
                            <DefaultSpinner />
                          </XStack>
                        )}
                      {taskDetail?.editable ? (
                        <XStack
                          zi='$2'
                          w='$20'
                          h='$20'
                          br='$10'
                          ai='center'
                          jc='center'
                          pos='absolute'
                          t='$0'
                          r='$0'
                          onPress={ev => {
                            ev.stopPropagation();
                            setAttachmentToDelete(val.docId);
                            removeAttachment({
                              taskId: +id!,
                              documentId: val.docId,
                            });
                          }}
                        >
                          <DeleteFileIconSvg />
                        </XStack>
                      ) : null}
                      <RenderFileIcon fileType={val.contentType} />
                    </XStack>
                  ))}
                  {taskDetail?.editable && (
                    <ImageAndDocPicker
                      disabled={attachmentLoading}
                      onSuccess={(assets, variant) => {
                        const asset = assets[0];

                        if (!!asset) {
                          let newFile;
                          if (variant === 'image') {
                            const newAsset = asset as ImagePickerAsset;
                            newFile = {
                              uri: newAsset?.uri as string,
                              type: mime.getType(newAsset?.fileName as string),
                              name: newAsset.fileName as string,
                            };
                          } else {
                            const newAsset = asset as DocumentPickerAsset;
                            newFile = {
                              uri: newAsset?.uri as string,
                              type: mime.getType(newAsset?.name as string),
                              name: newAsset.name as string,
                            };
                          }
                          const formData = new FormData();
                          formData?.append('file', newFile as any);
                          uploadAttachment(formData);
                        }
                      }}
                    >
                      <XStack pos='relative' ai='center' jc='center'>
                        {attachmentLoading && (
                          <XStack
                            zi='$3'
                            pos='absolute'
                            t='$2'
                            b='$2'
                            l='$2'
                            r='$2'
                            bg='rgba(0,0,0,0.3)'
                            ai='center'
                            jc='center'
                            br='$4'
                          >
                            <DefaultSpinner />
                          </XStack>
                        )}
                        <AddNewAttachmentIconSVG />
                      </XStack>
                    </ImageAndDocPicker>
                  )}
                </XStack>
                <Button
                  mt='$24'
                  disabled={!taskDetail?.editable}
                  isLoading={
                    activityPerforming === 'task_completed' && updateLoading
                  }
                  onPress={() => {
                    setActivityPerforming('task_completed');
                    updateTask({
                      taskId: +id!,
                      activityType: 8,
                    });
                  }}
                  variant={
                    !taskDetail?.editable ? 'primary' : 'outlinedPrimary'
                  }
                >
                  {!taskDetail?.editable
                    ? t('home.taskCompleted')
                    : t('home.completeTask')}
                </Button>
              </YStack>
              <ViewHistory taskId={+id!} />
              <Comments taskId={+id!} />
            </YStack>
          </ScrollView>

          {taskDetail?.editable && (
            <AddTaskComment taskId={+id!} scrollRef={scrollRef} />
          )}
        </LoaderComponent>
      )}
      <DateTimePickerModal
        isVisible={openDatePicker}
        mode={'date'}
        minimumDate={new Date()}
        date={
          taskDetail?.taskDueDate
            ? new Date(taskDetail?.taskDueDate)
            : new Date()
        }
        onConfirm={date => {
          setActivityPerforming('update_due_date');
          updateTask({
            taskId: +id!,
            taskDueDate: date?.toISOString(),
            activityType: 17,
          });
          setTimeout(() => {
            setOpenDatePicker(false);
          }, 0);
        }}
        onCancel={() => {
          setOpenDatePicker(false);
        }}
      />
      <SelectUserSheet
        bottomSheetRef={bottomSheetRef}
        selectedUserId={assignTo?.userId}
        isLoading={updateLoading}
        onSelect={userId => {
          setActivityPerforming('update_assign_to');
          updateTask({
            taskId: +id!,
            taskMembers: [userId],
            activityType: 5,
          });
        }}
      />
      <TeamMemberSheet
        bottomSheetRef={teamBottomSheetRef}
        teamMembers={assignedTeam?.teamMembers ?? []}
      />
      <UpdateTaskDescriptionSheet
        taskId={+id!}
        bottomSheetRef={descriptionBottomSheetRef}
        description={taskDetail?.description}
        onCancel={() => {
          descriptionBottomSheetRef.current?.close();
        }}
        onSuccess={() => {
          refetch();
          descriptionBottomSheetRef.current?.close();
        }}
      />
    </AnimatedYStack>
  );
};

export default TaskDetail;
