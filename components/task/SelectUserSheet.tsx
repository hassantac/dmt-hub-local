import {
  BottomSheetBackdrop,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import BottomSheet from '@gorhom/bottom-sheet/';
import { FlashList } from '@shopify/flash-list';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  HeartIconSvg,
  SearchIconSVG,
  UserSelectCheckIconSVG,
} from 'assets/icons';
import axios from 'axios';
import useUpdateEffect from 'hooks/useUpdateEffect';
import { some } from 'lodash';
import { FC, RefObject, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Toast } from 'react-native-toast-notifications';
import useDebounce from 'react-use/lib/useDebounce';
import { Portal, XStack, YStack } from 'tamagui';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { ITMSearchedUsersResponseType } from 'types & schemas/task/task.types';
import Button from 'ui/button';
import AvatarImage from 'ui/general/AvatarImage';
import IconButton from 'ui/general/IconButton';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
  foreignBottomSheetRef?: RefObject<BottomSheet>;
  selectedUserId?: number;
  isLoading?: boolean;
  onSelect?: (userId: number) => void;
};

type IFavUpdateType = {
  userId: number;
};

const SelectUserSheet: FC<IPropsType> = ({
  bottomSheetRef,
  selectedUserId,
  isLoading = false,
  onSelect = () => {},
}) => {
  const { bottom } = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [searchApi, setSearchApi] = useState('');
  const [t] = useTranslation();

  const [selectedUser, setSelectedUser] = useState<number | null>(
    selectedUserId as number
  );
  const [itemToFav, setItemToFav] = useState<number | null>(null);

  const {
    data: favoriteUsersList,
    isLoading: favoriteLoading,
    refetch,
  } = useQuery({
    queryKey: ['taskManagement/user/favourite/list'],
    queryFn: async () => axios.get(`/v1/taskManagement/user/favourite/list`),
    select: (res: AxiosApiResponse<ITMSearchedUsersResponseType>) =>
      res?.data?.result?.favouriteUsersList,
  });

  const {
    data: searchedUsers,
    isLoading: searchLoading,
    refetch: searchRefetch,
  } = useQuery({
    queryKey: ['taskManagement/user/search', searchApi],
    queryFn: async () =>
      axios.get(`/v1/taskManagement/user/search?searchValue=${searchApi}`),
    select: (res: AxiosApiResponse<ITMSearchedUsersResponseType>) =>
      res?.data?.result,
    enabled: !!searchApi,
  });

  useDebounce(
    () => {
      setSearchApi(search);
    },
    600,
    [search]
  );

  useUpdateEffect(() => {
    if (selectedUserId) {
      setSelectedUser(selectedUserId);
    }
  }, [selectedUserId]);

  const { mutate: addToFav, isPending: favLoading } = useMutation({
    mutationKey: ['taskManagement/user/favourite/add'],
    mutationFn: (body: IFavUpdateType) =>
      axios.post(`/v1/taskManagement/user/favourite/add`, body),
    onSuccess: (res: AxiosApiResponse<unknown>) => {
      if (res.data.status) {
        Toast.show(t('home.userAddToFavoriteSuccessfully'), {
          type: 'success',
        });
        refetch();
        searchRefetch();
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
      setItemToFav(null);
    },
  });

  const { mutate: removeFromFav, isPending: unFavLoading } = useMutation({
    mutationKey: ['taskManagement/user/favourite/remove'],
    mutationFn: (body: IFavUpdateType) =>
      axios.post(`/v1/taskManagement/user/favourite/remove`, body),
    onSuccess: (res: AxiosApiResponse<unknown>) => {
      if (res.data.status) {
        Toast.show(t('home.userRemovedFromFavoriteSuccessfully'), {
          type: 'success',
        });
        refetch();
        searchRefetch();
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
      setItemToFav(null);
    },
  });

  return (
    <Portal>
      <BottomSheet
        keyboardBlurBehavior='restore'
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
          setSelectedUser(selectedUserId || null);
        }}
      >
        <YStack p='$16' f={1}>
          <YStack ai='flex-start'>
            <Typography size='$16' medium col='black'>
              {t('home.selectAssignees')}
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
          {search?.length > 0 ? (
            <YStack flexGrow={1}>
              <FlashList
                data={searchedUsers?.applicationUsersList}
                keyExtractor={item => String(item.userId)}
                showsVerticalScrollIndicator={false}
                extraData={{ selectedUser, itemToFav }}
                estimatedItemSize={42}
                renderItem={({ item }) => (
                  <XStack
                    w='100%'
                    py='$9'
                    ai='center'
                    gap='$4'
                    bg='#fff'
                    onPress={() => {
                      if (item.userId === selectedUser) {
                        setSelectedUser(null);
                      } else {
                        setSelectedUser(item?.userId);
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
                      <AvatarImage
                        size='$42'
                        docId={item.profileImage?.externalDocumentId}
                      />
                      {item?.userId === selectedUser && (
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
                          {item?.userNameEn}
                        </Typography>
                      </YStack>

                      <Typography size='$12' col='#68727D'>
                        {item?.email}
                      </Typography>
                    </YStack>
                    <XStack px='$10' ai='center' jc='center'>
                      <IconButton
                        bg='transparent'
                        icon={() =>
                          itemToFav === item?.userId &&
                          (favLoading || unFavLoading) ? (
                            <DefaultSpinner />
                          ) : (
                            <HeartIconSvg
                              fill={
                                some(searchedUsers?.favouriteUsersList, {
                                  userId: item?.userId,
                                })
                                  ? '#00A2A0'
                                  : 'transparent'
                              }
                            />
                          )
                        }
                        onPress={() => {
                          setItemToFav(item.userId);
                          if (
                            some(searchedUsers?.favouriteUsersList, {
                              userId: item?.userId,
                            })
                          ) {
                            removeFromFav({ userId: item?.userId });
                          } else {
                            addToFav({ userId: item?.userId });
                          }
                        }}
                      />
                    </XStack>
                  </XStack>
                )}
                ListEmptyComponent={() => {
                  if (searchLoading) {
                    return <DefaultSpinner />;
                  }
                  return <></>;
                }}
              />
            </YStack>
          ) : (
            <YStack flexGrow={1}>
              <FlashList
                data={favoriteUsersList}
                keyExtractor={item => String(item.userId)}
                showsVerticalScrollIndicator={false}
                extraData={{ selectedUser, itemToFav }}
                estimatedItemSize={42}
                renderItem={({ item }) => (
                  <XStack
                    w='100%'
                    py='$9'
                    ai='center'
                    gap='$4'
                    bg='#fff'
                    onPress={() => {
                      if (item.userId === selectedUser) {
                        setSelectedUser(null);
                      } else {
                        setSelectedUser(item?.userId);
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
                      <AvatarImage
                        size='$42'
                        docId={item.profileImage?.externalDocumentId}
                      />
                      {item?.userId === selectedUser && (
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
                    <YStack f={1} paddingStart='$5' ai={'flex-start'}>
                      <Typography size='$14' semiBold mb='$2'>
                        {item?.userNameEn}
                      </Typography>
                      <Typography size='$12' col='#68727D'>
                        {item?.email}
                      </Typography>
                    </YStack>
                    <XStack px='$10' ai='center' jc='center'>
                      <IconButton
                        bg='transparent'
                        icon={() =>
                          itemToFav === item?.userId && unFavLoading ? (
                            <DefaultSpinner />
                          ) : (
                            <HeartIconSvg fill='#00A2A0' />
                          )
                        }
                        onPress={() => {
                          setItemToFav(item.userId);
                          removeFromFav({ userId: item?.userId });
                        }}
                      />
                    </XStack>
                  </XStack>
                )}
                ListEmptyComponent={() => {
                  if (favoriteLoading) {
                    return <DefaultSpinner />;
                  }

                  return <></>;
                }}
              />
            </YStack>
          )}
          <XStack ai='center' jc='center' pt='$14' pb={bottom}>
            <Button
              disabled={!selectedUser}
              isLoading={isLoading}
              variant='primary'
              fullWidth
              onPress={() => {
                Keyboard.dismiss();
                onSelect(selectedUser as number);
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

export default SelectUserSheet;
