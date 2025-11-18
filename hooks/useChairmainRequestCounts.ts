import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { IChairmanTaskCount } from 'types & schemas/chairmanTasks/chairmanTasks.types';
import { AxiosApiResponse } from 'types & schemas/common.types';

const useChairmanRequestCounts = ({
  requestTypeId,
  enabled = true,
}: {
  requestTypeId: number;
  enabled?: boolean;
}) => {
  const { data: taskCounts = [], isLoading } = useQuery({
    queryKey: ['chairmanOffice/count', requestTypeId],
    queryFn: async () =>
      axios.get(`/v1/chairmanOffice/count?requestTypeId=${requestTypeId}`),
    select: (res: AxiosApiResponse<IChairmanTaskCount[]>) => {
      return res.data.result;
    },
    enabled,
  });
  return { taskCounts, isLoading };
};

export default useChairmanRequestCounts;
