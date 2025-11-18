import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ITaskEnumType } from 'types & schemas/task/task.types';

const useTaskStatuses = () => {
  const { data: statusList = [], isLoading } = useQuery({
    queryKey: ['taskManagement/enum/statuses'],
    queryFn: async () => axios.get(`/v1/taskManagement/enum/statuses`),
    select: (res: AxiosApiResponse<ITaskEnumType[]>) => {
      return res.data.result?.map(val => ({
        value: val.code,
        label: val.valueEn,
      }));
    },
  });
  return { statusList, isLoading };
};

export default useTaskStatuses;
