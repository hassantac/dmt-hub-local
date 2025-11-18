import BottomSheet from '@gorhom/bottom-sheet';
import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import DefaultInboxItem from 'components/inbox/DefaultInboxItem';
import useGetTaUser from 'hooks/useGetTAUser';
import { useTAInboxCounts } from 'hooks/useInboxCounts';
import { includes, isEmpty, map, reject } from 'lodash';
import {
  Dispatch,
  FC,
  SetStateAction,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, RefreshControl } from 'react-native';
import { ScrollView, XStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import {
  ITAFilterType,
  ITAInboxResponseType,
} from 'types & schemas/inbox/inbox.types';
import Button from 'ui/button';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import EmptyListItem from 'ui/general/EmptyListItem';
import RemarksSheet from 'ui/sheets/RemarksSheet';
import Typography from 'ui/typography';
import { disableAutoTranslatorHeaders } from 'utils/axiosInterceptor.utils';

type SelectedRequestType = {
  requestId: number;
  serviceType: string;
};
interface IPropsType {
  setFiltersData: Dispatch<SetStateAction<ITAFilterType[]>>;
  selectedStatus: string;
}

const MyInboxTATab: FC<IPropsType> = ({ setFiltersData, selectedStatus }) => {
  const bottomSheetRef = useRef<BottomSheet>(null);
  const { taUser } = useGetTaUser();
  const [t] = useTranslation();

  const { refetch: refetchCount } = useTAInboxCounts({
    taEmployeeId: taUser?.taEmployeeId as number,
  });
  const [selected, setSelected] = useState<SelectedRequestType[]>([]);
  const [type, setType] = useState<'Approve' | 'Reject'>('Approve');

  const {
    data: inboxData = {
      inboxList: [],
      filters: [],
    },
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ['ta/inbox', taUser?.taEmployeeId, selectedStatus],
    queryFn: async () =>
      axios.get(
        `/v1/ta/inbox?taEmployeeId=${taUser?.taEmployeeId}${
          selectedStatus ? `&serviceType=${selectedStatus}` : ''
        }`,
        disableAutoTranslatorHeaders
      ),
    select: (res: AxiosApiResponse<ITAInboxResponseType>) =>
      res?.data?.result ?? {
        inboxList: [],
        filters: [],
      },
    enabled: Boolean(!!taUser && !!taUser?.taEmployeeId),
  });

  useEffect(() => {
    if (!isEmpty(inboxData) && inboxData?.filters?.length > 0) {
      setFiltersData(inboxData?.filters);
    }
  }, [inboxData?.filters]);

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
                  selected?.length === inboxData?.inboxList?.length
                    ? '#F2FFFF'
                    : '#F7F7F7'
                }
                mb='$20'
                onPress={() => {
                  if (selected?.length === inboxData?.inboxList?.length) {
                    setSelected([]);
                  } else {
                    setSelected(
                      map(inboxData?.inboxList, val => ({
                        requestId: val.requestId,
                        serviceType: val.serviceType,
                      }))
                    );
                  }
                }}
              >
                <Typography size='$14' medium>
                  {selected?.length === inboxData?.inboxList?.length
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
                }}
              />
            }
            data={inboxData?.inboxList}
            keyExtractor={_ => _.requestId?.toString()}
            renderItem={({ item }) => (
              <DefaultInboxItem
                inboxData={item}
                enableSelection
                hasSelectedItems={selected?.length > 0}
                isSelected={includes(
                  map(selected, 'requestId'),
                  item?.requestId
                )}
                onChangeSelection={() => {
                  if (includes(map(selected, 'requestId'), item?.requestId)) {
                    const newList = reject(selected, {
                      requestId: item?.requestId,
                    });
                    setSelected(newList);
                  } else {
                    setSelected([
                      ...selected,
                      {
                        requestId: item?.requestId,
                        serviceType: item?.serviceType,
                      },
                    ]);
                  }
                }}
              />
            )}
            estimatedItemSize={73}
            ListEmptyComponent={
              <EmptyListItem
                isLoading={isLoading}
                title={t('services.noInbox')}
              />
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
          <Button
            size='large'
            w={'50%'}
            f={1}
            onPress={() => {
              setType('Approve');
              bottomSheetRef.current?.expand();
            }}
          >
            {t('inbox.accept')}
          </Button>
          <Button
            size='large'
            w={'50%'}
            variant='danger'
            f={1}
            onPress={() => {
              setType('Reject');
              bottomSheetRef.current?.expand();
            }}
          >
            {t('inbox.reject')}
          </Button>
        </XStack>
      ) : null}
      <RemarksSheet
        requestItems={selected}
        actionType={type}
        onSuccess={() => {
          refetch();
          setSelected([]);
          bottomSheetRef.current?.close();
        }}
        bottomSheetRef={bottomSheetRef}
      />
    </>
  );
};

export default MyInboxTATab;
