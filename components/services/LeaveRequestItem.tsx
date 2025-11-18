import { RequestIconSvg } from 'assets/icons';
import moment from 'moment';
import { FC } from 'react';
import { XStack, XStackProps, YStack } from 'tamagui';
import { ILeaveRequestItem } from 'types & schemas/leaveRequests/leaveRequests.types';
import Typography from 'ui/typography';

interface IPropsType {
  ContainerProps?: XStackProps;
  leaveDetail: ILeaveRequestItem;
}

const LeaveRequestItem: FC<IPropsType> = ({
  ContainerProps = {},
  leaveDetail,
}) => {
  const getStatusPill = (status: ILeaveRequestItem['absenceStatus']) => {
    switch (status) {
      case 'Completed':
      case 'تام':
        return (
          <XStack px='$10' py='$5' br='$8' bg='#F5FFF3' bw='$1' boc='#009812'>
            <Typography size='$10' medium col='#009812'>
              {status}
            </Typography>
          </XStack>
        );
      case 'Saved':
      case 'محفوظ':
        return (
          <XStack px='$10' py='$5' br='$8' bg='#FFF3ED' bw='$1' boc='#FF9457'>
            <Typography size='$10' medium col='#FF9457'>
              {status}
            </Typography>
          </XStack>
        );
      default:
        return (
          <XStack px='$10' py='$5' br='$8' bg='#F8F8F8' bw='$1' boc='#8C8C8C'>
            <Typography size='$10' medium col='#8C8C8C'>
              {status}
            </Typography>
          </XStack>
        );
    }
  };

  return (
    <XStack
      pb='$16'
      pt='$8'
      gap='$12'
      bbw='$1'
      boc='#EEEEEE'
      {...ContainerProps}
    >
      <XStack p='$8' bg='#F7F7F7' w='$48' h='$48'>
        <RequestIconSvg />
      </XStack>
      <YStack f={1} gap='$2' jc='center'>
        <Typography size='$14' medium col='#000'>
          {leaveDetail?.type}
        </Typography>
        <Typography size='$12' col='#808080'>
          {`${
            leaveDetail?.startDate
              ? `${moment(leaveDetail?.startDate).format('DD MMM YYYY')}`
              : ''
          } - ${
            leaveDetail?.endDate
              ? `${moment(leaveDetail?.endDate).format('DD MMM YYYY')}`
              : ''
          }`}
        </Typography>
      </YStack>
      <XStack flexShrink={0} alignItems='center'>
        {getStatusPill(leaveDetail?.absenceStatus)}
      </XStack>
    </XStack>
  );
};

export default LeaveRequestItem;
