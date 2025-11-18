import { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import BottomSheet from '@gorhom/bottom-sheet/';
import { FlashList } from '@shopify/flash-list';
import { FC, RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { Portal, XStack, YStack } from 'tamagui';
import { ITaskTeamType } from 'types & schemas/task/task.types';
import AvatarImage from 'ui/general/AvatarImage';
import Typography from 'ui/typography';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
  teamMembers?: ITaskTeamType['teamMembers'];
};

const TeamMemberSheet: FC<IPropsType> = ({
  bottomSheetRef,
  teamMembers = [],
}) => {
  const [t] = useTranslation();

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
              {t('home.teamMembers')}
            </Typography>
          </YStack>

          <YStack flexGrow={1}>
            <FlashList
              data={teamMembers}
              keyExtractor={item => String(item.userId)}
              showsVerticalScrollIndicator={false}
              estimatedItemSize={42}
              renderItem={({ item }) => (
                <XStack w='100%' py='$9' ai='center' gap='$4' bg='#fff'>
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
                </XStack>
              )}
            />
          </YStack>
        </YStack>
      </BottomSheet>
    </Portal>
  );
};

export default TeamMemberSheet;
