import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { ITaUserResponseType } from 'types & schemas/attendance.types';
import { AxiosApiResponse } from 'types & schemas/common.types';

const useGetTaUser = () => {
  const {
    data: taUser,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['ta/user/fetch'],
    queryFn: async () => axios.get(`/v1/ta/user/fetch`),
    select: (res: AxiosApiResponse<ITaUserResponseType>) => {
      return res.data.result;
    },
  });
  return { taUser, isLoading, refetch, isRefetching };
};

export default useGetTaUser;
