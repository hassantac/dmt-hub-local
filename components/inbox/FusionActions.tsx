import BottomSheet from '@gorhom/bottom-sheet';
import { FC, useRef, useState } from 'react';
import { YStack, YStackProps } from 'tamagui';
import Button from 'ui/button';
import { IFusionActionType } from 'types & schemas/fusion/fusion.types';
import FusionActionSheet from 'ui/sheets/FusionActionSheet';

interface IPropsType {
  id: string;
  ContainerProps?: YStackProps;
  actions: IFusionActionType[];
  fromUserName: string;
  createdBy?: string;
}

const FusionActions: FC<IPropsType> = ({
  actions,
  id,
  ContainerProps = {},
  fromUserName,
  createdBy,
}) => {
  const bottomSheetRef = useRef<BottomSheet>(null);

  const [actionData, setActionData] = useState<IFusionActionType | null>(null);

  return (
    <YStack f={1} px='$16' mb='$16' py='$10' {...ContainerProps}>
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
            color: '#fff',
          }}
          backgroundColor={
            val?.actionId === 'REJECT'
              ? '#D20101'
              : val?.actionId === 'REASSIGN' || val?.actionId === 'WITHDRAW'
              ? '#3DAEFF'
              : '#00A2A0'
          }
          mb='$14'
        >
          {val?.title}
        </Button>
      ))}
      <FusionActionSheet
        action={actionData as IFusionActionType}
        bottomSheetRef={bottomSheetRef}
        id={id}
        fromUserName={fromUserName}
        createdBy={createdBy}
      />
    </YStack>
  );
};

export default FusionActions;
