import { XStack, YStack } from 'tamagui';
import ChairmanTaskGraph from './ChairmanTaskGraph';
import Typography from 'ui/typography';
import { useTranslation } from 'react-i18next';
import { FlashList } from '@shopify/flash-list';
import { CirclePlusIcon } from 'assets/icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FC } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { IChairmanTaskItem } from 'types & schemas/chairmanTasks/chairmanTasks.types';
import { router } from 'expo-router';
import ChairmanTaskItem from './ChairmanTaskItem';
import EmptyListItem from 'ui/general/EmptyListItem';
import CustomSkeleton from 'ui/general/CustomSkeleton';

interface IPropsType {
  requestType: number;
}

const ChairmanTaskManagement: FC<IPropsType> = ({ requestType }) => {
  const { bottom } = useSafeAreaInsets();
  const [t] = useTranslation();

  const {
    data: requestList = [],
    isLoading,
    isRefetching,
  } = useQuery({
    queryKey: ['chairmanOffice/list', requestType],
    queryFn: async () =>
      axios.get(
        `/v1/chairmanOffice/list?requestTypeId=${requestType}&maxRows=5`
      ),
    select: (res: AxiosApiResponse<IChairmanTaskItem[]>) => {
      return res.data.result;
    },
    enabled: Boolean(requestType),
  });

  const { data: canAdd = false } = useQuery({
    queryKey: ['chairmanOffice/createRequestPrivilege'],
    queryFn: async () => axios.get(`/v1/chairmanOffice/createRequestPrivilege`),
    select: (res: AxiosApiResponse<boolean>) => {
      return res.data.result;
    },
  });

  return (
    <YStack p='$16' flexGrow={1} pos='relative' bg='#F8F8F8'>
      <ChairmanTaskGraph requestType={requestType} />
      <XStack mt='$24' mb='$16' jc='space-between'>
        <Typography size={'$18'} semiBold>
          {t('task.recentRequests')}
        </Typography>
        <XStack
          onPress={() =>
            router.navigate({
              pathname: '/private/chairmanTasks/taskLists',
              params: {
                requestTypeId: requestType,
              },
            })
          }
          px='$14'
          py='$3'
          bg='#00A2A0'
          br='$2'
        >
          <Typography size={'$14'} medium color='#fff'>
            {t('task.viewAll')}
          </Typography>
        </XStack>
      </XStack>
      <YStack flex={1} mb='$5'>
        <FlashList
          estimatedItemSize={70}
          showsVerticalScrollIndicator={false}
          data={requestList}
          keyExtractor={item => item.requestId?.toString()}
          renderItem={({ item }) => <ChairmanTaskItem item={item} />}
          ListEmptyComponent={
            <EmptyListItem
              LoadingSkeletons={[...Array(6)].map((_, index) => (
                <CustomSkeleton
                  key={index}
                  height={55}
                  width='100%'
                  borderRadius={12}
                />
              ))}
              isLoading={isLoading || isRefetching}
              title={`${t('home.noTaskAvailable')}`}
            />
          }
        />
      </YStack>
      {canAdd && (
        <YStack
          position='absolute'
          right='$5'
          bottom={bottom + 10}
          onPress={() =>
            router.navigate({
              pathname: '/private/chairmanTasks/addRequest',
              params: { requestTypeId: requestType },
            })
          }
        >
          <CirclePlusIcon />
        </YStack>
      )}
    </YStack>
  );
};

export default ChairmanTaskManagement;
