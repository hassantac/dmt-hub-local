import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { XStack, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ITaskCommentsApiResponse } from 'types & schemas/task/task.types';
import AvatarImage from 'ui/general/AvatarImage';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';
import dMoment from 'utils/dMoment.utils';

interface IPropsType {
  taskId?: number;
}

const Comments: FC<IPropsType> = ({ taskId }) => {
  const [t] = useTranslation();

  const { data: comments, isLoading } = useQuery({
    queryKey: ['taskManagement/comments/list', taskId],
    queryFn: async () =>
      axios.get(`/v1/taskManagement/comments/list?taskId=${taskId}`),
    select: (res: AxiosApiResponse<ITaskCommentsApiResponse>) =>
      res?.data?.result?.taskCommentList,
    enabled: !!taskId,
    refetchInterval: 10000,
  });

  return (
    <YStack>
      <YStack ai={'flex-start'}>
        <Typography size='$16' col='#8A8A8A' medium>
          {t('home.comments')}
          <Typography size='$16' medium>
            ({comments?.length || 0})
          </Typography>
        </Typography>
      </YStack>
      {isLoading ? (
        <XStack w='100%' ai='center' jc='center' mt='$8'>
          <DefaultSpinner />
        </XStack>
      ) : (
        <YStack mt='$8'>
          {comments?.map((comment, i) => (
            <XStack
              key={comment.id}
              p='$12'
              bbc='#E7E7E7'
              bbw={i === 2 ? '$0' : '$1'}
            >
              <XStack>
                <AvatarImage
                  size='$32'
                  docId={comment?.user?.profileImage?.externalDocumentId}
                />
              </XStack>
              <YStack marginStart='$12' ai={'flex-start'} f={1}>
                <XStack f={1} w='100%' ai='center' jc='space-between'>
                  <XStack f={1}>
                    <Typography
                      size='$11'
                      $lgMobiles={{ fontSize: '$12' }}
                      semiBold
                      numberOfLines={1}
                    >
                      {comment?.user?.userNameEn}
                    </Typography>
                  </XStack>
                  <Typography
                    marginStart='$8'
                    size='$11'
                    $lgMobiles={{ fontSize: '$12' }}
                    medium
                    col='#7A7A7A'
                  >
                    {dMoment(comment?.logDate).fromNow()}
                  </Typography>
                </XStack>
                <Typography mt='$4' size='$11' $lgMobiles={{ fontSize: '$12' }}>
                  {comment?.comments}
                </Typography>
              </YStack>
            </XStack>
          ))}
        </YStack>
      )}
    </YStack>
  );
};

export default Comments;
