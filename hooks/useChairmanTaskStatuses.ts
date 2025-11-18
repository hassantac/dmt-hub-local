import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ITaskEnumType } from 'types & schemas/task/task.types';

const useChairmanTaskStatuses = () => {
  const { data: statusList = [], isLoading } = useQuery({
    queryKey: ['chairmanOffice/enum/status'],
    queryFn: async () => axios.get('/v1/chairmanOffice/enum/status'),
    select: (res: AxiosApiResponse<ITaskEnumType[]>) => {
      return res.data.result?.map(val => ({
        value: val.code,
        label: val.valueEn,
      }));
    },
  });
  return { statusList, isLoading };
};

export default useChairmanTaskStatuses;
