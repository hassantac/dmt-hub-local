import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { defaultPageSize } from 'config';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import EmptyListItem from 'ui/general/EmptyListItem';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import { ICmsInboxType, IInboxType } from 'types & schemas/cms/cms.types';
import useGlobalState from 'states/global.state';
import CmsInboxItem from 'ui/general/CmsInboxItem';
import CmsAttachmentBottomSheet from 'components/cms/CmsAttachmentBottomSheet';
import CmsInfoBottomSheet from 'components/cms/CmsInfoBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';
import { router } from 'expo-router';
import CmsStructureSelector from 'components/cms/CmsStructureSelector';
import i18n from 'utils/i18n';
import CmsInboxTypeItem from 'components/cms/CmsInboxTypeItem';

const Cms = () => {
  const { top } = useSafeAreaInsets();
  const [t] = useTranslation();
  const { cmsToken } = useGlobalState();

  const bottomSheetAttachmentRef = useRef<BottomSheet>(null);
  const bottomSheetInfoRef = useRef<BottomSheet>(null);

  const [active, setActive] = useState<number | null>(null);
  const [selectedInbox, setSelectedInbox] = useState<ICmsInboxType | null>(
    null
  );

  const {
    data: inboxType = [],
    isLoading: typeLoading,
    refetch: refetchTypes,
  } = useQuery({
    queryKey: ['cms/inboxTypes'],
    queryFn: async () => axios.get(`/v1/cms/inboxTypes`),
    select: (res: AxiosApiResponse<IInboxType[]>) => res?.data?.result,
  });

  useEffect(() => {
    if (!active && inboxType?.length > 0) {
      setActive(inboxType[0]?.code as number);
    }
  }, [active, inboxType]);

  const {
    data: { pages: fetchedPages = [] } = {},
    refetch,
    fetchNextPage,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    isRefetching,
  } = useInfiniteQuery({
    queryKey: ['cms/documentInbox/list', active],
    queryFn: async ({ pageParam = 0 }) => {
      const response: AxiosApiResponse<ICmsInboxType[]> = await axios.get(
        `/v1/cms/documentInbox/list`,
        {
          params: {
            cms_token: cmsToken,
            inboxType: active,
            offSet: pageParam * defaultPageSize,
            maxRows: defaultPageSize,
            pageIndex: pageParam,
            language: i18n.language === 'en' ? 'EN' : 'AR',
          },
        }
      );
      return { data: response.data.result, pageNumber: pageParam };
    },
    getNextPageParam: lastPage => {
      if (lastPage?.data?.length < defaultPageSize) {
        return undefined;
      }
      return lastPage?.pageNumber + 1;
    },
    initialPageParam: 0,
    enabled: !!cmsToken && !!active,
  });

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const inboxData = fetchedPages?.map(data => data?.data ?? []).flat();
  return (
    <YStack f={1} bg='white' minHeight='$100' minWidth='$2'>
      <PrimaryHeader hasBackBtn title={t('cms.cms')} mt={top} zi='$3' />
      <YStack f={1} bg='#F8F8F8'>
        <CmsStructureSelector />
        {typeLoading ? (
          <XStack p='$16' gap='$10'>
            <CustomSkeleton
              height={36}
              width='10%'
              borderRadius={12}
              marginBottom={0}
            />
            <CustomSkeleton
              height={36}
              width='25%'
              borderRadius={12}
              marginBottom={0}
            />
            <CustomSkeleton
              height={36}
              width='25%'
              borderRadius={12}
              marginBottom={0}
            />
            <CustomSkeleton
              height={36}
              width='15%'
              borderRadius={12}
              marginBottom={0}
            />
          </XStack>
        ) : (
          <YStack py='$16'>
            <FlatList
              contentContainerStyle={{
                alignSelf: 'flex-start',
              }}
              horizontal
              showsHorizontalScrollIndicator={false}
              extraData={active}
              data={inboxType}
              keyExtractor={item => item.code.toString()}
              renderItem={({ item, index }) => (
                <CmsInboxTypeItem
                  item={item}
                  active={active as number}
                  onPress={() => {
                    setActive(item?.code);
                  }}
                  ContainerProps={{ marginStart: index === 0 ? '$16' : '$0' }}
                />
              )}
            />
          </YStack>
        )}
        <YStack f={1} px='$16'>
          <FlashList
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={() => {
                  refetch();
                  refetchTypes();
                }}
              />
            }
            extraData={active}
            showsVerticalScrollIndicator={false}
            data={inboxData}
            keyExtractor={item => item.id?.toString()}
            renderItem={({ item }) => (
              <CmsInboxItem
                item={item}
                selectedInbox={selectedInbox}
                setSelectedInbox={setSelectedInbox}
                onPressAttachment={() =>
                  bottomSheetAttachmentRef.current?.expand()
                }
                onPressInfo={() => bottomSheetInfoRef.current?.expand()}
                onPressView={() => {
                  router.navigate({
                    pathname: '/private/cms/doc-detail',
                    params: {
                      id: item?.documentId,
                      inboxType: active,
                      isAlreadyRead: item?.ownerUserId ? 'True' : 'False',
                      subject: item?.subject,
                      tsfId: item.transferId,
                      tsfFromName: item?.fromUser,
                      tsfFrom: item?.transferFromUserId,
                      tsfFromStructure: item?.fromStructureId,
                      canSign: item?.canSign ? 'True' : 'False',
                    },
                  });
                }}
              />
            )}
            estimatedItemSize={154}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            ListEmptyComponent={
              <EmptyListItem
                isLoading={isLoading || isRefetching}
                title={t('cms.emptyCms')}
                LoadingSkeletons={
                  <YStack f={1} w='100%'>
                    <CustomSkeleton
                      height={150}
                      width='100%'
                      borderRadius={12}
                    />
                    <CustomSkeleton
                      height={150}
                      width='100%'
                      borderRadius={12}
                    />
                    <CustomSkeleton
                      height={150}
                      width='100%'
                      borderRadius={12}
                    />
                    <CustomSkeleton
                      height={150}
                      width='100%'
                      borderRadius={12}
                    />
                  </YStack>
                }
              />
            }
            ListFooterComponent={
              <XStack p='$24' w='100%' ai='center' jc='center'>
                {isFetchingNextPage && <DefaultSpinner />}
              </XStack>
            }
          />
        </YStack>
      </YStack>
      <CmsAttachmentBottomSheet
        bottomSheetRef={bottomSheetAttachmentRef}
        docId={selectedInbox?.documentId as number}
        subject={selectedInbox?.subject as string}
      />
      <CmsInfoBottomSheet
        bottomSheetRef={bottomSheetInfoRef}
        inboxItem={selectedInbox as ICmsInboxType}
      />
    </YStack>
  );
};

export default Cms;
