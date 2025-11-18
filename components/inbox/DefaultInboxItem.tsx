import { InboxSelectedItemIconSvg } from 'assets/icons';
import { router } from 'expo-router';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Circle, XStack, XStackProps, YStack } from 'tamagui';
import { ITAInboxType } from 'types & schemas/inbox/inbox.types';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import Typography, { TypographyText } from 'ui/typography';
import dMoment from 'utils/dMoment.utils';
import { getNameColorSync } from 'utils/getNameInitials';

interface IPropsType {
  ContainerProps?: XStackProps;
  inboxData: Partial<ITAInboxType>;
  enableSelection?: boolean;
  isSelected?: boolean;
  hasSelectedItems?: boolean;
  onChangeSelection?: VoidFunction;
  isFromDashboard?: boolean;
}

const DefaultInboxItem: FC<IPropsType> = ({
  ContainerProps = {},
  inboxData,
  hasSelectedItems = false,
  isSelected = false,
  enableSelection = false,
  onChangeSelection = () => {},
  isFromDashboard = false,
}) => {
  const [t] = useTranslation();

  const { initials, color } = getNameColorSync(inboxData?.employeeEnglishName!);

  return (
    <XStack
      gap='$13'
      pt='$17'
      pb='$13'
      bbw='$1'
      boc='#EBEBEB'
      bg={isSelected ? '#F2FFFF' : 'unset'}
      ai='center'
      onPress={() => {
        if (enableSelection && hasSelectedItems) {
          onChangeSelection();
        } else {
          router.navigate({
            pathname: `/private/inbox/detail`,
            params: {
              requestId: inboxData?.requestId,
              serviceType: inboxData?.serviceType,
              navigatingFrom: isFromDashboard ? 'dashboard' : 'inbox',
            },
          });
        }
      }}
      onLongPress={() => {
        if (enableSelection) {
          onChangeSelection();
        }
      }}
      {...ContainerProps}
    >
      <Circle
        size='$46'
        bg={isSelected ? '$primary' : color}
        disabled={!enableSelection}
        onPress={ev => {
          if (enableSelection) {
            ev.stopPropagation();
            onChangeSelection();
          }
        }}
      >
        {isSelected ? (
          <InboxSelectedItemIconSvg />
        ) : (
          <Typography size='$16' semiBold col='white'>
            {initials}
          </Typography>
        )}
      </Circle>
      <YStack f={1}>
        <XStack w='100%' jc='space-between' ai='center' gap='$6' mb='$5'>
          <TypographyText f={1} fontSize='$14' semiBold numberOfLines={1}>
            <LanguageContentSwitcher
              titleEn={inboxData?.employeeEnglishName}
              titleAr={inboxData?.employeeArabicName}
            />
          </TypographyText>
          <Typography size='$12' semiBold col='#888888'>
            {dMoment(inboxData?.date).format('DD-MMM-YY')}
          </Typography>
        </XStack>
        <Typography size='$12' col='#808080' mb='$3'>
          <LanguageContentSwitcher
            titleEn={inboxData?.statusNameEnglish}
            titleAr={inboxData?.statusNameArabic}
          />
        </Typography>
        <XStack gap='$5' ai='center'>
          <Circle
            size='$6'
            bg={
              inboxData?.serviceType === 'ManualEntry' ? '#EA8003' : '#009560'
            }
          />
          <Typography
            size='$12'
            medium
            col={
              inboxData?.serviceType === 'ManualEntry' ? '#EA8003' : '#009560'
            }
          >
            {inboxData?.serviceType === 'ManualEntry'
              ? t('services.manualRequest')
              : t('services.requestPermission')}
          </Typography>
        </XStack>
      </YStack>
    </XStack>
  );
};

export default DefaultInboxItem;
