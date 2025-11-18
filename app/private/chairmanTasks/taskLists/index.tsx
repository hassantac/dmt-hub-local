import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  CirclePlusIcon,
  CrossWhiteSmIconSvg,
  SearchIconSVG,
} from 'assets/icons';
import axios from 'axios';
import ChairmanTaskFilters from 'components/chairmanTask/ChairmanTaskFilters';
import ChairmanTaskItem from 'components/chairmanTask/ChairmanTaskItem';
import { defaultPageSize } from 'config';
import { router, useLocalSearchParams } from 'expo-router';
import useChairmanTaskStatuses from 'hooks/useChairmanTaskStatuses';
import { find } from 'lodash';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import { IChairmanTaskItem } from 'types & schemas/chairmanTasks/chairmanTasks.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import TextField from 'ui/forms/TextField';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import EmptyListItem from 'ui/general/EmptyListItem';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import TabRenderer, { ITab } from 'ui/general/TabRenderer';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';
import useDebounce from 'react-use/lib/useDebounce';
import ChairmanTaskSortFilters from 'components/chairmanTask/ChairmanTaskSortFilter';
import useCDWidgetPrivilege from 'hooks/useCDWidgetPrivilege';

type IParamsType = {
  requestTypeId: string;
  statusId: string;
};

const AllRequest = () => {
  const { top, bottom } = useSafeAreaInsets();
  const [t] = useTranslation();
  const { statusList } = useChairmanTaskStatuses();

  const { requestTypeId, statusId } = useLocalSearchParams<IParamsType>();

  const { CDWidgetPrivilege } = useCDWidgetPrivilege();

  const [requestType, setRequestType] = useState(+requestTypeId || 1);
  const [selectedStatus, setSelectedStatus] = useState(statusId || '');
  const [sortFilter, setSortFilter] = useState('');
  const [search, setSearch] = useState('');
  const [searchApi, setSearchApi] = useState('');

  const sortFilters = [
    {
      value: 'sortBy=dueDate&sortOrder=asc',
      label: t('task.dueDateAsc'),
    },
    {
      value: 'sortBy=dueDate&sortOrder=desc',
      label: t('task.dueDateDesc'),
    },
    {
      value: 'sortBy=status&sortOrder=asc',
      label: t('task.statusAsc'),
    },
    {
      value: 'sortBy=status&sortOrder=desc',
      label: t('task.statusDesc'),
    },
  ];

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

  const {
    data: { pages: fetchedPages = [] } = {},
    fetchNextPage,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = useInfiniteQuery({
    queryKey: [
      'chairmanOffice/list',
      selectedStatus,
      requestType,
      searchApi,
      sortFilter,
    ],
    queryFn: async ({ pageParam }) => {
      const response: AxiosApiResponse<IChairmanTaskItem[]> = await axios.get(
        `/v1/chairmanOffice/list?offSet=${
          pageParam * defaultPageSize
        }&maxRows=10&requestTypeId=${requestType}${
          selectedStatus ? `&statusId=${selectedStatus}` : ''
        }${sortFilter ? `&${sortFilter}` : ''}${
          !!searchApi ? `&searchKey=${searchApi}` : ''
        }`
      );

      return {
        data: response.data?.result,
        pageNumber: pageParam,
      };
    },
    initialPageParam: 0,
    getNextPageParam: lastPage => {
      if (lastPage?.data?.length < 10) {
        return undefined;
      }

      return lastPage?.pageNumber + 1;
    },
  });

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const tasksListData = fetchedPages?.map(data => data?.data ?? []).flat();

  useDebounce(
    () => {
      setSearchApi(search);
    },
    600,
    [search]
  );

  const { data: canAdd = false } = useQuery({
    queryKey: ['chairmanOffice/createRequestPrivilege'],
    queryFn: async () => axios.get(`/v1/chairmanOffice/createRequestPrivilege`),
    select: (res: AxiosApiResponse<boolean>) => {
      return res.data.result;
    },
  });

  return (
    <YStack f={1} pt={top} bg='#fff' pos='relative'>
      <PrimaryHeader hasBackBtn title={t('task.allRequests')} />
      <TabRenderer
        activeTab={requestType}
        onChangeTab={val => {
          setSearch('');
          setSelectedStatus('');
          setSortFilter('');
          setRequestType(val as number);
        }}
        tabs={tabsList}
      />
      {CDWidgetPrivilege?.emiratiAffairs ||
      CDWidgetPrivilege?.taskManagement ? (
        <YStack flexGrow={1} bg='#F8F8F8'>
          <XStack w='100%' px='$16' ai='center' gap='$10' mt='$16'>
            <XStack f={1}>
              <TextField
                startIcon={<SearchIconSVG />}
                bg='white'
                variant='medium'
                placeholder={t('task.searchForRequest')}
                placeholderTextColor='#767676'
                borderColor='#E8E8E8'
                fontSize='$14'
                col='black'
                px='$10'
                py='$12'
                br='$3'
                w='100%'
                value={search}
                onChangeText={setSearch}
              />
            </XStack>
            <XStack ai='center' gap='$10'>
              <ChairmanTaskFilters
                selectedStatus={selectedStatus}
                setSelectedStatus={setSelectedStatus}
              />
              <ChairmanTaskSortFilters
                selectedStatus={sortFilter}
                setSelectedStatus={setSortFilter}
                sortingOptionList={sortFilters}
              />
            </XStack>
          </XStack>
          <XStack w='100%' px='$16' ai='center' gap='$8' my='$10'>
            {!!selectedStatus && statusList?.length > 0 && (
              <XStack ai='center' bg='$primary' px='$8' py='$5' br='$2'>
                <Typography size='$14' col='white'>
                  {find(statusList, { value: selectedStatus })?.label}
                </Typography>
                <XStack
                  paddingStart='$10'
                  onPress={() => setSelectedStatus('')}
                >
                  <CrossWhiteSmIconSvg />
                </XStack>
              </XStack>
            )}
            {!!sortFilter && sortFilters?.length > 0 && (
              <XStack ai='center' bg='$primary' px='$8' py='$5' br='$2'>
                <Typography size='$14' col='white'>
                  {find(sortFilters, { value: sortFilter })?.label}
                </Typography>
                <XStack paddingStart='$10' onPress={() => setSortFilter('')}>
                  <CrossWhiteSmIconSvg />
                </XStack>
              </XStack>
            )}
          </XStack>
          <YStack flexGrow={1} px='$16' py='$8'>
            {isRefetching || isLoading ? (
              <>
                <YStack>
                  {[...Array(6)].map((_, index) => (
                    <CustomSkeleton
                      key={index}
                      height={55}
                      width='100%'
                      borderRadius={12}
                    />
                  ))}
                </YStack>
              </>
            ) : (
              <FlashList
                refreshControl={
                  <RefreshControl
                    refreshing={isRefetching}
                    onRefresh={refetch}
                  />
                }
                showsVerticalScrollIndicator={false}
                data={tasksListData}
                keyExtractor={_ => _.requestId?.toString()}
                renderItem={({ item }) => <ChairmanTaskItem item={item} />}
                estimatedItemSize={55}
                removeClippedSubviews={false}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListEmptyComponent={
                  <EmptyListItem
                    isLoading={isLoading}
                    title={`${t('home.noTaskAvailable')}`}
                  />
                }
                ListFooterComponent={
                  <XStack p='$24' w='100%' ai='center' jc='center'>
                    {isFetchingNextPage && <DefaultSpinner />}
                  </XStack>
                }
              />
            )}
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
        </YStack>
      ) : null}
    </YStack>
  );
};

export default AllRequest;
