import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import moment from 'moment';
import { AxiosApiResponse } from 'types & schemas/common.types';

type IParams = {
  empId?: number | string;
  permId?: number | string;
  permDate?: string;
};

const useTaPermissionsRemainingBalance = ({
  empId,
  permId,
  permDate,
}: IParams) => {
  const { data = '', isLoading } = useQuery({
    queryKey: [
      'ta/user/permission/fetchRemainingBalance',
      empId,
      permId,
      permDate,
    ],
    queryFn: async () =>
      axios.get(
        `/v1/ta/user/permission/fetchRemainingBalance?empId=${empId}&permId=${permId}&permDate=${moment(
          permDate
        ).format('YYYY-MM-DD')}`
      ),
    select: (res: AxiosApiResponse<{ remainingPermissionBalance: string }>) => {
      return res?.data?.result?.remainingPermissionBalance;
    },
    enabled: Boolean(!!empId && !!permId && !!permDate),
  });
  return {
    remainingBalance: data,
    isLoading,
  };
};

export default useTaPermissionsRemainingBalance;
