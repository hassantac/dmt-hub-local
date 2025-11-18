import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { IChairmanTaskCount } from 'types & schemas/chairmanTasks/chairmanTasks.types';
import { AxiosApiResponse } from 'types & schemas/common.types';

const useUSTaskCounts = ({
  enabled = true,
  widgetType = 'US',
}: {
  enabled?: boolean;
  widgetType: 'US' | 'PPC' | 'GeneralTask';
}) => {
  const { data: taskCounts = [], isLoading } = useQuery({
    queryKey: ['taskManagement/widget/count', widgetType],
    queryFn: async () =>
      axios.get(`/v1/taskManagement/widget/count?widgetType=${widgetType}`),
    select: (res: AxiosApiResponse<IChairmanTaskCount[]>) => {
      return res.data.result;
    },
    enabled: enabled,
  });
  return { taskCounts, isLoading };
};

export default useUSTaskCounts;
