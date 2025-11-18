import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ITaskEnumType } from 'types & schemas/task/task.types';

const useTaskAssignTypes = () => {
  const { data: assignTypesList = [], isLoading } = useQuery({
    queryKey: ['taskManagement/enum/assignTypes'],
    queryFn: async () => axios.get(`/v1/taskManagement/enum/assignTypes`),
    select: (res: AxiosApiResponse<ITaskEnumType[]>) => {
      return res.data.result?.map(val => ({
        value: val.code,
        label: val.valueEn,
      }));
    },
  });
  return { assignTypesList, isLoading };
};

export default useTaskAssignTypes;
