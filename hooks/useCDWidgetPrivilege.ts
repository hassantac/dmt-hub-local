import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';

const useCDWidgetPrivilege = () => {
  const {
    data: CDWidgetPrivilege,
    isLoading,
    isRefetching,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['chairmanOffice/showCDWidgetPrivilege'],
    queryFn: async () => axios.get(`/v1/chairmanOffice/showCDWidgetPrivilege`),
    select: (
      res: AxiosApiResponse<{
        taskManagement: boolean;
        emiratiAffairs: boolean;
      }>
    ) => {
      return res.data.result;
    },
    retry: false,
  });
  return {
    CDWidgetPrivilege,
    isLoading,
    isError,
    refetch,
    isRefetching,
  };
};

export default useCDWidgetPrivilege;
