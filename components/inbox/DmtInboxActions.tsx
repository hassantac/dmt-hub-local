import BottomSheet from '@gorhom/bottom-sheet';
import { router } from 'expo-router';
import { find } from 'lodash';
import { FC, useRef, useState } from 'react';
import { YStack, YStackProps } from 'tamagui';
import {
  DmtInboxActionType,
  IDmtInboxDetailType,
} from 'types & schemas/inbox/inbox.types';
import Button from 'ui/button';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import DmtInboxRemarksSheet from 'ui/sheets/DmtInboxRemarkSheet';
import { dmtInboxActionArrayWithColor } from './DmtInboxRequestHistory';
import HearingInboxRemarksSheet from 'ui/sheets/HearingInboxRemarkSheet';

interface IPropsType {
  requestId: number;
  hearingId?: number | null;
  ContainerProps?: YStackProps;
  actions: IDmtInboxDetailType['actions'];
  variant?: 'dmt' | 'hearing';
}

const DmtInboxActions: FC<IPropsType> = ({
  actions,
  requestId,
  hearingId,
  ContainerProps = {},
  variant = 'dmt',
}) => {
  const bottomSheetRef = useRef<BottomSheet>(null);

  const [actionData, setActionData] = useState<DmtInboxActionType | null>(null);

  return (
    <YStack
      f={1}
      bg='#F8F8F8'
      br='$3'
      py='$24'
      px='$16'
      mb='$16'
      {...ContainerProps}
    >
      {actions.map(val => (
        <Button
          key={val.actionId}
          onPress={() => {
            setActionData(val);
            bottomSheetRef.current?.expand();
          }}
          labelProps={{
            size: '$16',
            medium: true,
            color: val.actionType === 'Close' ? '#000' : '#fff',
          }}
          backgroundColor={
            find(dmtInboxActionArrayWithColor, { action: val.actionType })
              ?.mainColor ?? 'transparent'
          }
          mb='$14'
        >
          <LanguageContentSwitcher
            titleAr={val.actionNameAr}
            titleEn={val.actionNameEn}
          />
        </Button>
      ))}
      {variant === 'hearing' ? (
        <HearingInboxRemarksSheet
          bottomSheetRef={bottomSheetRef}
          selectedItems={[
            { requestId: requestId, hearingId: hearingId as number },
          ]}
          actionData={actionData}
          onSuccess={() => {
            router.navigate({
              pathname: '/private/inbox',
              params: { resetFilters: 'true', activeTab: '3' },
            });
            bottomSheetRef.current?.close();
          }}
        />
      ) : (
        <DmtInboxRemarksSheet
          bottomSheetRef={bottomSheetRef}
          requestId={requestId}
          hearingId={hearingId}
          actionData={actionData}
          onSuccess={() => {
            router.navigate({
              pathname: '/private/inbox',
              params: { resetFilters: 'true', activeTab: '2' },
            });
            bottomSheetRef.current?.close();
          }}
        />
      )}
    </YStack>
  );
};

export default DmtInboxActions;
