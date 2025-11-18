import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ITaskEnumType } from 'types & schemas/task/task.types';

const useTaskFilters = () => {
  const { data: filtersList = [], isLoading } = useQuery({
    queryKey: ['taskManagement/enum/filters'],
    queryFn: async () => axios.get(`/v1/taskManagement/enum/filters`),
    select: (res: AxiosApiResponse<ITaskEnumType[]>) => {
      return res.data.result?.map(val => ({
        value: val.code,
        label: val.valueEn,
      }));
    },
  });
  return { filtersList, isLoading };
};

export default useTaskFilters;
