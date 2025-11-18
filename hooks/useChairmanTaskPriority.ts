import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ITaskEnumType } from 'types & schemas/task/task.types';

const useChairmanTaskPriority = () => {
  const { data: priorityList = [], isLoading } = useQuery({
    queryKey: ['chairmanOffice/enum/priority'],
    queryFn: async () => axios.get('/v1/chairmanOffice/enum/priority'),
    select: (res: AxiosApiResponse<ITaskEnumType[]>) => {
      return res.data.result?.map(val => ({
        value: val.code,
        label: val.valueEn,
      }));
    },
  });
  return { priorityList, isLoading };
};

export default useChairmanTaskPriority;
