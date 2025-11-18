import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';

const useUSWidgetPrivilege = () => {
  const {
    data: USWidgetPrivilege,
    isLoading,
    isError,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ['taskManagement/showUSWidgetPrivilege'],
    queryFn: async () => axios.get(`/v1/taskManagement/showUSWidgetPrivilege`),
    select: (res: AxiosApiResponse<boolean>) => {
      return res.data.result;
    },
    retry: false,
  });
  return {
    USWidgetPrivilege,
    isLoading,
    isError,
    isRefetching,
    refetch,
  };
};

export default useUSWidgetPrivilege;
