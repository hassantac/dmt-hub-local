import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ITaskEnumType } from 'types & schemas/task/task.types';

const useTaskActivityTypes = () => {
  const { data: activityTypesList = [], isLoading } = useQuery({
    queryKey: ['taskManagement/enum/activityTypes'],
    queryFn: async () => axios.get(`/v1/taskManagement/enum/activityTypes`),
    select: (res: AxiosApiResponse<ITaskEnumType[]>) => {
      return res.data.result?.map(val => ({
        value: val.code,
        label: val.valueEn,
      }));
    },
  });
  return { activityTypesList, isLoading };
};

export default useTaskActivityTypes;
