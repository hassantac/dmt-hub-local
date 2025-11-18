import BottomSheet from '@gorhom/bottom-sheet';
import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery } from '@tanstack/react-query';
import axios from 'axios';
import { isEmpty, map, reject, some, uniqBy } from 'lodash';
import { Dispatch, FC, SetStateAction, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, RefreshControl } from 'react-native';
import { ScrollView, XStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import {
  DmtInboxActionType,
  IHearingInboxResponseType,
  ITAFilterType,
} from 'types & schemas/inbox/inbox.types';
import Button from 'ui/button';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import EmptyListItem from 'ui/general/EmptyListItem';
import Typography from 'ui/typography';
import { disableAutoTranslatorHeaders } from 'utils/axiosInterceptor.utils';
import DefaultHearingInboxItem from './DefaultHearingInboxItem';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import HearingInboxRemarksSheet from 'ui/sheets/HearingInboxRemarkSheet';
import { defaultPageSize } from 'config';
import useDeepCompareEffect from 'hooks/useDeepCompareEffect';
import { useHearingInboxCounts } from 'hooks/useInboxCounts';

type SelectedRequestType = {
  requestId: number;
  hearingId: number;
};
interface IPropsType {
  setFiltersData: Dispatch<SetStateAction<ITAFilterType[]>>;
  selectedStatus: string;
}

const HearingInboxTab: FC<IPropsType> = ({
  setFiltersData,
  selectedStatus,
}) => {
  const { refetch: refetchCount } = useHearingInboxCounts();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const [t] = useTranslation();
  const [selected, setSelected] = useState<SelectedRequestType[]>([]);
  const [singleSelected, setSingleSelected] =
    useState<SelectedRequestType | null>(null);
  const [action, setAction] = useState<DmtInboxActionType | null>(null);

  const {
    data: { pages: fetchedPages = [] } = {},
    fetchNextPage,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = useInfiniteQuery({
    queryKey: ['hearing-inbox/vote/list', selectedStatus],
    queryFn: async ({ pageParam }) => {
      const response: AxiosApiResponse<IHearingInboxResponseType> =
        await axios.get(
          `/v1/hearing-inbox/vote/list?offSet=${
            pageParam * defaultPageSize
          }&maxRows=10${
            selectedStatus ? `&serviceIdFilter=${selectedStatus}` : ''
          }`,
          disableAutoTranslatorHeaders
        );

      return {
        data: response.data?.result?.inboxList,
        filters: response?.data?.result?.filters,
        actions: response?.data?.result?.actions,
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

  const inboxListData = fetchedPages?.map(data => data?.data ?? []).flat();
  const inboxFiltersData = fetchedPages
    ?.map(data => data?.filters ?? [])
    .flat();
  const inboxActions = uniqBy(
    fetchedPages?.map(data => data?.actions ?? []).flat(),
    'actionId'
  );

  useDeepCompareEffect(() => {
    if (!isEmpty(inboxFiltersData) && inboxFiltersData?.length > 0) {
      setFiltersData(uniqBy(inboxFiltersData, 'value'));
    }
  }, [inboxFiltersData]);

  return (
    <>
      {isLoading || isRefetching ? (
        <ScrollView f={1} pt='$15'>
          {[...Array(6)].map((_, index) => (
            <CustomSkeleton
              key={index}
              height={85}
              width='100%'
              borderRadius={12}
            />
          ))}
        </ScrollView>
      ) : (
        <>
          {selected?.length > 0 ? (
            <XStack ai='flex-start'>
              <XStack
                py='$4'
                px='$23'
                br='$7'
                bg={
                  selected?.length === inboxListData?.length
                    ? '#F2FFFF'
                    : '#F7F7F7'
                }
                mb='$20'
                onPress={() => {
                  if (selected?.length === inboxListData?.length) {
                    setSelected([]);
                  } else {
                    setSelected(
                      map(inboxListData, val => ({
                        requestId: val.requestId,
                        hearingId: val.hearingId,
                      }))
                    );
                  }
                }}
              >
                <Typography size='$14' medium>
                  {selected?.length === inboxListData?.length
                    ? t('common.clearSelection')
                    : t('common.selectAll')}
                </Typography>
              </XStack>
            </XStack>
          ) : null}
          <FlashList
            overScrollMode='never'
            showsVerticalScrollIndicator={false}
            extraData={selected}
            contentContainerStyle={{
              paddingBottom: selected?.length > 0 ? 80 : 0,
            }}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={() => {
                  refetch();
                  refetchCount();
                  setSelected([]);
                }}
              />
            }
            data={inboxListData}
            keyExtractor={_ => `${_.requestId}-${_.hearingId}`}
            renderItem={({ item }) => (
              <DefaultHearingInboxItem
                inboxData={item}
                enableSelection
                hasSelectedItems={selected?.length > 0}
                isSelected={some(selected, {
                  hearingId: item?.hearingId,
                  requestId: item?.requestId,
                })}
                onChangeSelection={() => {
                  if (
                    some(selected, {
                      hearingId: item?.hearingId,
                      requestId: item?.requestId,
                    })
                  ) {
                    const newList = reject(selected, {
                      requestId: item?.requestId,
                    });
                    setSelected(newList);
                  } else {
                    setSelected([
                      ...selected,
                      {
                        requestId: item?.requestId,
                        hearingId: item?.hearingId,
                      },
                    ]);
                  }
                }}
                showActions={!selected?.length}
                actions={inboxActions}
                onPressAction={val => {
                  setAction(val);
                  setSingleSelected({
                    hearingId: item?.hearingId,
                    requestId: item?.requestId,
                  });
                  bottomSheetRef?.current?.expand();
                }}
              />
            )}
            estimatedItemSize={73}
            removeClippedSubviews={false}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            ListEmptyComponent={
              <EmptyListItem
                isLoading={isLoading}
                title={t('inbox.noHearing')}
              />
            }
            ListFooterComponent={
              <XStack p='$24' w='100%' ai='center' jc='center'>
                {isFetchingNextPage}
              </XStack>
            }
          />
        </>
      )}
      {selected?.length > 0 ? (
        <XStack
          p='$16'
          ai='center'
          pos='absolute'
          b='$0'
          l='$0'
          r='$0'
          bg='white'
          btlr='$4'
          btrr='$4'
          shadowColor='#546374AD'
          shadowOpacity={0.32}
          shadowRadius='$15'
          shadowOffset={{
            width: '$0',
            height: '$-10',
          }}
          elevation={Platform.OS === 'android' ? 3 : 0}
          zi='$5'
          gap='$10'
        >
          {inboxActions?.map(val => (
            <Button
              key={val?.actionId}
              variant={val.actionId ? 'primary' : 'danger'}
              size='large'
              w='50%'
              f={1}
              onPress={() => {
                setAction(val);
                bottomSheetRef.current?.expand();
              }}
            >
              <LanguageContentSwitcher
                titleAr={val.actionNameAr}
                titleEn={val.actionNameEn}
              />
            </Button>
          ))}
        </XStack>
      ) : null}
      <HearingInboxRemarksSheet
        bottomSheetRef={bottomSheetRef}
        selectedItems={singleSelected ? [singleSelected] : selected}
        actionData={action}
        onSuccess={() => {
          refetch();
          setSingleSelected(null);
          setSelected([]);
          setAction(null);
          bottomSheetRef.current?.close();
        }}
      />
    </>
  );
};

export default HearingInboxTab;
