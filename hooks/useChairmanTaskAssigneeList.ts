import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { IAssigneeResponseType } from 'types & schemas/chairmanTasks/chairmanTasks.types';
import { AxiosApiResponse } from 'types & schemas/common.types';

interface IParamType {
  requestTypeId: number;
  stepId?: number;
}

const useChairmanTaskAssigneeList = ({
  requestTypeId,
  stepId = 1,
}: IParamType) => {
  const { data: taskAssigneeList = [], isLoading } = useQuery({
    queryKey: ['chairmanOffice/assigneeList', requestTypeId, stepId],
    queryFn: async () =>
      axios.get(
        `/v1/chairmanOffice/assigneeList?requestTypeId=${requestTypeId}&stepId=${stepId}`
      ),
    select: (res: AxiosApiResponse<IAssigneeResponseType[]>) => {
      return res.data.result
        ?.flatMap(item => item.assignee)
        .map(val => ({
          value: `${val.userId}`,
          label: val.userNameEn,
        }));
    },
    enabled: Boolean(requestTypeId) && Boolean(stepId),
  });
  return { taskAssigneeList, isLoading };
};

export default useChairmanTaskAssigneeList;
