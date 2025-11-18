import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ITaskWidgetType, ITopicType } from 'types & schemas/task/task.types';

const useTopics = ({
  enabled = true,
  widgetType,
}: {
  enabled?: boolean;
  widgetType?: ITaskWidgetType | null;
}) => {
  const {
    data: topicsList = [],
    isLoading,
    isRefetching,
  } = useQuery({
    queryKey: ['taskManagement/topics/list', widgetType],
    queryFn: async () =>
      axios.get(
        `/v1/taskManagement/topics/list?taskRequestedMod=${
          widgetType === 'US' ? 2 : widgetType === 'PPC' ? 3 : 1
        }`
      ),
    select: (
      res: AxiosApiResponse<{
        taskTopicList: ITopicType[];
      }>
    ) => {
      return res.data.result?.taskTopicList?.map(val => ({
        value: val.topicId,
        label: val.topicNameEn,
      }));
    },
    enabled: enabled && Boolean(widgetType),
  });
  return { topicsList, isLoading: isLoading || isRefetching };
};

export default useTopics;
