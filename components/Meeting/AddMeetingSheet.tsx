import { XStack, YStack } from 'tamagui';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import { FC, RefObject } from 'react';
import {
  OutlineCalendarIcon,
  OutlineEditIcon,
  OutlineTimeCalendarIcon,
  OutlineUserIcon,
  RepeatIcon,
  SubjectOutlineIcon,
} from 'assets/icons';
import Typography from 'ui/typography';
import Button from 'ui/button';
import { Keyboard } from 'react-native';

import { Portal } from '@gorhom/portal';
import { useTranslation } from 'react-i18next';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
};

const AddMeetingSheet: FC<IPropsType> = ({ bottomSheetRef }) => {
  const [t] = useTranslation();
  return (
    <>
      <Portal>
        <BottomSheet
          handleIndicatorStyle={{ width: 100, backgroundColor: '#E3E3E3' }}
          backdropComponent={dropProps => (
            <BottomSheetBackdrop
              {...dropProps}
              appearsOnIndex={0}
              disappearsOnIndex={-1}
              onPress={() => requestAnimationFrame(() => Keyboard.dismiss())}
            />
          )}
          index={-1}
          containerStyle={{
            borderRadius: 0,
          }}
          ref={bottomSheetRef}
          snapPoints={[430]}
          enablePanDownToClose
        >
          <YStack f={1} pt='$10' px='$16'>
            <XStack ai='center'>
              <OutlineTimeCalendarIcon />
              <Typography marginStart='$6' size='$14' medium>
                {t('meeting.addNewMeeting')}
              </Typography>
            </XStack>

            <YStack f={1} mt='$25'>
              <XStack
                mb='$12'
                ai={'center'}
                gap='$8'
                py='$5'
                bbw={1}
                bbc={'#E8E8E8'}
              >
                <OutlineEditIcon />
                <BottomSheetTextInput placeholder={t('meeting.title')} />
              </XStack>
              <XStack
                mb='$12'
                ai={'center'}
                gap='$8'
                py='$5'
                bbw={1}
                bbc={'#E8E8E8'}
              >
                <OutlineUserIcon />
                <BottomSheetTextInput
                  placeholder={t('meeting.addParticipants')}
                />
              </XStack>
              <XStack
                mb='$12'
                ai={'center'}
                gap='$8'
                py='$5'
                bbw={1}
                bbc={'#E8E8E8'}
              >
                <OutlineCalendarIcon />
                <BottomSheetTextInput
                  placeholder={t('meeting.start&EndDate')}
                />
              </XStack>
              <XStack
                mb='$12'
                ai={'center'}
                gap='$8'
                py='$5'
                bbw={1}
                bbc={'#E8E8E8'}
              >
                <RepeatIcon />
                <BottomSheetTextInput placeholder={t('meeting.repeat')} />
              </XStack>
              <XStack
                mb='$12'
                ai={'center'}
                gap='$8'
                py='$5'
                bbw={1}
                bbc={'#E8E8E8'}
              >
                <SubjectOutlineIcon />
                <BottomSheetTextInput placeholder={t('meeting.description')} />
              </XStack>
            </YStack>
            <Button mb='$10' size='large'>
              {t('meeting.create')}
            </Button>
          </YStack>
        </BottomSheet>
      </Portal>
    </>
  );
};

export default AddMeetingSheet;
