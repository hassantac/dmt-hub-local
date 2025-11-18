import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';

const useAderpPrivilledge = () => {
  const {
    data: aderpPrivilege,
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['aderp/inbox/visibility'],
    queryFn: async () => axios.get(`/v1/aderp/inbox/visibility`),
    select: (
      res: AxiosApiResponse<{
        aderpInbox: boolean;
        oracleFusionInbox: boolean;
      }>
    ) => {
      return res.data.result;
    },
  });

  return { aderpPrivilege, isLoading, isError, refetch, isRefetching };
};

export default useAderpPrivilledge;
