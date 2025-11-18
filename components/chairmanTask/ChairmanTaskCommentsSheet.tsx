import { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import BottomSheet from '@gorhom/bottom-sheet/';
import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { FC, RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { Circle, Portal, Stack, XStack, YStack } from 'tamagui';
import { IRequestCommentType } from 'types & schemas/chairmanTasks/chairmanTasks.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import AvatarImage from 'ui/general/AvatarImage';
import EmptyListItem from 'ui/general/EmptyListItem';
import Typography from 'ui/typography';
import dMoment from 'utils/dMoment.utils';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
  requestId: number;
};

const ChairmanTaskCommentsSheet: FC<IPropsType> = ({
  bottomSheetRef,
  requestId,
}) => {
  const [t] = useTranslation();

  const {
    data: comments = [],
    isLoading,
    isRefetching,
  } = useQuery({
    queryKey: ['chairmanOffice/request/feedback', requestId],
    queryFn: async () =>
      axios.get(`/v1/chairmanOffice/request/feedback?requestId=${requestId}`),
    select: (res: AxiosApiResponse<IRequestCommentType[]>) =>
      res?.data?.result ?? [],
    enabled: Boolean(requestId),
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
        snapPoints={[400]}
        enablePanDownToClose={false}
      >
        <YStack p='$16' f={1}>
          <YStack ai='flex-start'>
            <Typography size='$16' medium col='black'>
              {t('home.comments')}
            </Typography>
          </YStack>

          <YStack flexGrow={1} py='$20'>
            <FlashList
              data={comments}
              keyExtractor={item => String(item?.logId)}
              showsVerticalScrollIndicator={false}
              estimatedItemSize={42}
              renderItem={({ item, index }) => (
                <XStack gap='$8'>
                  <XStack w='$8' jc='center' pos='relative'>
                    <Circle
                      size='$8'
                      bg='#00A2A0'
                      pos='absolute'
                      t='$10'
                      l='$0'
                    />
                    {index !== comments?.length - 1 ? (
                      <Stack
                        w='$2'
                        bg='#00A2A0'
                        mb='$-10'
                        mt={index === 0 ? '$10' : 'unset'}
                      />
                    ) : (
                      <></>
                    )}
                  </XStack>
                  <AvatarImage
                    size='$32'
                    docId={item?.createdBy?.profileImage?.externalDocumentId}
                  />
                  <YStack f={1} pb='$16' gap='$4'>
                    <Typography size='$14' semiBold col='#121212'>
                      {item?.createdBy?.userNameEn}
                    </Typography>
                    <Typography size='$12' medium col='#7A7A7A'>
                      {`${t('task.level')} ${item?.step?.level} ${
                        item?.createdOn
                          ? `- ${dMoment(item?.createdOn).format(
                              'DD-MM-YYYY - HH:mm'
                            )}`
                          : ''
                      }`}
                    </Typography>
                    <Typography size='$12' col='#000'>
                      {item?.feedback}
                    </Typography>
                  </YStack>
                </XStack>
              )}
              ListEmptyComponent={
                <EmptyListItem
                  isLoading={isLoading || isRefetching}
                  title={t('home.noData')}
                />
              }
            />
          </YStack>
        </YStack>
      </BottomSheet>
    </Portal>
  );
};

export default ChairmanTaskCommentsSheet;
