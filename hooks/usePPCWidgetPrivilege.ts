import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';

const usePPCWidgetPrivilege = () => {
  const {
    data: PPCWidgetPrivilege,
    isLoading,
    isError,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ['taskManagement/showPPCWidgetPrivilege'],
    queryFn: async () => axios.get(`/v1/taskManagement/showPPCWidgetPrivilege`),
    select: (res: AxiosApiResponse<boolean>) => {
      return res.data.result;
    },
    retry: false,
  });
  return {
    PPCWidgetPrivilege,
    isLoading,
    isError,
    isRefetching,
    refetch,
  };
};

export default usePPCWidgetPrivilege;
