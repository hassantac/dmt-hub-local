import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';

export const useCalendarCounts = () => {
  const {
    data: totalCounts,
    isLoading,
    refetch,
    isError,
    isRefetching,
  } = useQuery({
    queryKey: ['calendar/meeting/counts'],
    queryFn: async () => axios.get(`/v1/calendar/meeting/counts`),
    select: (res: AxiosApiResponse<number>) => {
      return res.data.result ?? 0;
    },
    retry: false,
  });
  return { totalCounts, isLoading, refetch, isError, isRefetching };
};
