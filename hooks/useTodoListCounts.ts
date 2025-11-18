import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';

export const useTodoListCounts = () => {
  const {
    data: totalCounts,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['user-todo-list/count'],
    queryFn: async () => axios.get(`/v1/user-todo-list/count`),
    select: (res: AxiosApiResponse<number>) => {
      return res.data.result ?? 0;
    },
  });
  return { totalCounts, isLoading, refetch };
};
