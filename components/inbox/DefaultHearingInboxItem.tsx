import {
  HearingApproveIcon,
  HearingRejectIcon,
  InboxSelectedItemIconSvg,
} from 'assets/icons';
import { router } from 'expo-router';
import { FC } from 'react';
import { Circle, XStack, XStackProps, YStack } from 'tamagui';
import {
  DmtInboxActionType,
  IHearingInboxType,
} from 'types & schemas/inbox/inbox.types';
import IconButton from 'ui/general/IconButton';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import Typography, { TypographyText } from 'ui/typography';
import dMoment from 'utils/dMoment.utils';
import { getNameColorSync } from 'utils/getNameInitials';

interface IPropsType {
  ContainerProps?: XStackProps;
  inboxData: Partial<IHearingInboxType>;
  showActions?: boolean;
  actions?: DmtInboxActionType[];
  onPressAction?: (val: DmtInboxActionType) => void;
  enableSelection?: boolean;
  isSelected?: boolean;
  hasSelectedItems?: boolean;
  onChangeSelection?: VoidFunction;
  isFromDashboard?: boolean;
}

const DefaultHearingInboxItem: FC<IPropsType> = ({
  ContainerProps = {},
  inboxData,
  showActions = false,
  actions = [],
  onPressAction = () => {},
  hasSelectedItems = false,
  isSelected = false,
  enableSelection = false,
  onChangeSelection = () => {},
  isFromDashboard = false,
}) => {
  const { initials, color } = getNameColorSync(inboxData?.creator?.userNameEn!);

  return (
    <XStack
      gap='$13'
      pt='$17'
      pb='$13'
      bbw='$1'
      boc='#EBEBEB'
      ai='center'
      onPress={() => {
        if (enableSelection && hasSelectedItems) {
          onChangeSelection();
        } else {
          router.navigate({
            pathname: `/private/inbox/hearing-detail/${inboxData?.requestId}`,
            params: {
              hearingId: inboxData?.hearingId,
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
      <XStack f={1} gap='$10'>
        <YStack f={1}>
          <XStack w='100%' jc='space-between' ai='center' gap='$6' mb='$5'>
            <TypographyText f={1} fontSize='$14' semiBold numberOfLines={1}>
              <LanguageContentSwitcher
                titleEn={inboxData?.creator?.userNameEn}
                titleAr={inboxData?.creator?.userNameAr}
              />
            </TypographyText>
          </XStack>
          <XStack ai='center' gap='$4' f={1}>
            <Typography size='$12' semiBold color='$primary'>
              {inboxData?.requestNumber}
            </Typography>
            <Typography size='$12' semiBold color='#808080'>
              -
            </Typography>
            <XStack f={1}>
              <Typography size='$12' semiBold color='#808080'>
                <LanguageContentSwitcher
                  titleEn={inboxData?.currentStep?.stepNameEn}
                  titleAr={inboxData?.currentStep?.stepNameAr}
                />
              </Typography>
            </XStack>
          </XStack>
          <XStack f={1} gap='$4' ai='center'>
            <XStack ai='center' gap='$5'>
              <Circle size='$6' bg='#953C00' />
              <Typography size='$12' medium col='#953C00'>
                {inboxData?.hearingSerialNo}
              </Typography>
            </XStack>
            <Typography size='$12' semiBold color='#808080'>
              -
            </Typography>
            <Typography size='$12' semiBold color='#808080'>
              <LanguageContentSwitcher
                titleEn={inboxData?.service?.serviceNameEn}
                titleAr={inboxData?.service?.serviceNameAr}
              />
            </Typography>
          </XStack>
        </YStack>
        <YStack gap='$10'>
          <Typography size='$12' semiBold col='#888888'>
            {dMoment(inboxData?.creationDate).format('DD-MMM-YY')}
          </Typography>
          {showActions && actions?.length > 0 ? (
            <XStack ai='center' gap='$4'>
              {actions?.map(val => (
                <IconButton
                  rounded
                  size='small'
                  bw='$1'
                  boc={val.actionId ? '#A8E7BD' : '#FFD5D5'}
                  bg={val.actionId ? '#F0FFF5' : '#FFF1F1'}
                  icon={val?.actionId ? HearingApproveIcon : HearingRejectIcon}
                  onPress={ev => {
                    ev.stopPropagation();
                    onPressAction(val);
                  }}
                />
              ))}
            </XStack>
          ) : null}
        </YStack>
      </XStack>
    </XStack>
  );
};

export default DefaultHearingInboxItem;
