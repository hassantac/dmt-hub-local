import {
  BottomSheetBackdrop,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import BottomSheet from '@gorhom/bottom-sheet/';
import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery } from '@tanstack/react-query';
import { SearchIconSVG, UserSelectCheckIconSVG } from 'assets/icons';
import axios from 'axios';
import useAderpUser from 'hooks/useAderpUser';
import useUpdateEffect from 'hooks/useUpdateEffect';
import { includes, map, reject } from 'lodash';
import { FC, RefObject, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useDebounce from 'react-use/lib/useDebounce';
import { Circle, Portal, XStack, YStack } from 'tamagui';
import Button from 'ui/button';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';
import { getNameColorSync } from 'utils/getNameInitials';
import i18n from 'utils/i18n';

type ISelected = {
  value: string;
  label: string;
};

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
  defaultSelected?: ISelected[];
  onSelect?: (userIds: ISelected[]) => void;
  optionWindowTitle?: string;
  isMultiSelect?: boolean;
  empHrmsId: string;
  orgId: string;
};

const AderpUserSelectorSheet: FC<IPropsType> = ({
  bottomSheetRef,
  defaultSelected,
  onSelect = () => {},
  optionWindowTitle,
  isMultiSelect = true,
  empHrmsId,
  orgId,
}) => {
  const { bottom } = useSafeAreaInsets();

  const [t] = useTranslation();
  const [search, setSearch] = useState('');
  const [searchDebounced, setSearchDebounced] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<ISelected[]>(
    defaultSelected ?? []
  );
  const { aderpUSer } = useAderpUser({ empHrmsId, orgId });

  const {
    data: { pages: fetchedPages = [] } = {},
    fetchNextPage,
    isLoading: usersLoading,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: [
      'aderp/getNtfcReassignUsers',
      searchDebounced,
      aderpUSer?.userName,
      empHrmsId,
      orgId,
    ],
    queryFn: async ({ pageParam }) => {
      const response = await axios.post(`/v1/aderp/getNtfcReassignUsers`, {
        sessionLang: i18n.language === 'en' ? 'US' : 'AR',
        searchText: searchDebounced,
        userName: aderpUSer?.userName,
        empHrmsId: empHrmsId,
        orgId: orgId,
        pageSize: '10',
      });
      return {
        data: response?.data?.result?.map(val => ({
          value: val?.userName,
          label: val?.fullName,
        })),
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
    enabled: !!aderpUSer?.userName,
  });

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };
  const userListData = fetchedPages?.map(data => data?.data ?? []).flat();

  useDebounce(
    () => {
      setSearchDebounced(search);
    },
    600,
    [search]
  );

  useUpdateEffect(() => {
    if (!!defaultSelected) {
      setSelectedUsers(defaultSelected);
    }
  }, [defaultSelected]);

  return (
    <Portal>
      <BottomSheet
        keyboardBlurBehavior='restore'
        android_keyboardInputMode='adjustResize'
        handleIndicatorStyle={{ width: 100, backgroundColor: '#E3E3E3' }}
        enableContentPanningGesture={false}
        backdropComponent={dropProps => (
          <BottomSheetBackdrop
            {...dropProps}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
          />
        )}
        index={-1}
        containerStyle={{
          borderRadius: 0,
        }}
        ref={bottomSheetRef}
        snapPoints={[650]}
        enablePanDownToClose={false}
        onChange={() => {
          setSelectedUsers(defaultSelected || []);
        }}
      >
        <YStack p='$16' f={1}>
          <YStack ai='flex-start'>
            <Typography size='$16' medium col='black'>
              {optionWindowTitle}
            </Typography>
          </YStack>
          <XStack
            mb='$12'
            ai={'center'}
            gap='$8'
            bw='$1'
            bg='#F7F7F7'
            boc={'#E8E8E8'}
            height='$45'
            my='$18'
            px='$10'
            br='$3'
          >
            <SearchIconSVG />
            <BottomSheetTextInput
              textAlign={i18n.language === 'ar' ? 'right' : 'left'}
              style={{
                flex: 1,
                height: '100%',
                width: '100%',
              }}
              value={search}
              onChangeText={setSearch}
              placeholder={t('home.searchConnections')}
            />
          </XStack>
          <YStack flexGrow={1}>
            <FlashList
              data={userListData || []}
              keyExtractor={item => item?.value?.toString()}
              showsVerticalScrollIndicator={false}
              extraData={{ selectedUsers }}
              estimatedItemSize={42}
              onEndReached={loadMore}
              onEndReachedThreshold={0.5}
              renderItem={({ item }) => {
                const { initials, color } = getNameColorSync(item?.label);

                return (
                  <XStack
                    key={item?.value}
                    w='100%'
                    py='$9'
                    ai='center'
                    gap='$4'
                    bg='#fff'
                    onPress={() => {
                      if (isMultiSelect) {
                        if (
                          selectedUsers?.some(val => val.value === item?.value)
                        ) {
                          const newList = reject(
                            selectedUsers,
                            v => v?.value === item?.value
                          );
                          setSelectedUsers(newList);
                        } else {
                          setSelectedUsers([...selectedUsers, item]);
                        }
                      } else {
                        setSelectedUsers([item]);
                      }
                    }}
                  >
                    <XStack
                      h='$42'
                      w='$42'
                      br='$10'
                      pos='relative'
                      overflow='hidden'
                    >
                      <Circle size='$42' bg={color}>
                        <Typography size='$15' semiBold col='white'>
                          {initials}
                        </Typography>
                      </Circle>
                      {includes(map(selectedUsers, 'value'), item?.value) && (
                        <XStack
                          pos='absolute'
                          t={0}
                          r={0}
                          b={0}
                          l={0}
                          bg='#00A2A0CF'
                          zIndex='$5'
                          jc='center'
                          ai='center'
                          br='$10'
                        >
                          <UserSelectCheckIconSVG />
                        </XStack>
                      )}
                    </XStack>
                    <YStack f={1} paddingStart='$5'>
                      <YStack ai={'flex-start'}>
                        <Typography size='$14' semiBold mb='$2'>
                          {item?.label}
                        </Typography>
                      </YStack>
                    </YStack>
                  </XStack>
                );
              }}
              ListEmptyComponent={() => {
                if (usersLoading) {
                  return <DefaultSpinner />;
                }
                return <></>;
              }}
            />
          </YStack>
          <XStack ai='center' jc='center' pt='$14' pb={bottom}>
            <Button
              disabled={!selectedUsers}
              isLoading={usersLoading}
              variant='primary'
              fullWidth
              onPress={() => {
                Keyboard?.dismiss();
                onSelect(selectedUsers);
              }}
            >
              {t('home.select')}
            </Button>
          </XStack>
        </YStack>
      </BottomSheet>
    </Portal>
  );
};

export default AderpUserSelectorSheet;
