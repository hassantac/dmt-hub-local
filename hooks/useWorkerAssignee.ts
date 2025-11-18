import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import i18n from 'utils/i18n';

export interface WorkerAssignee {
  personId: number;
  assignmentId: number;
  legalEntityId: number;
  assignmentNumber: string;
  assignmentStatusType: string;
  assignmentName: string;
  assignmentType: string;
  assignmentUserStatus: string;
}

const useWorkerAssignee = (personId?: number) => {
  const { data: workerAssigneeList = [], isLoading } = useQuery({
    queryKey: ['oracle-fusion/absence/workerAssignee', personId],
    queryFn: async () =>
      axios.get(
        `/v1/oracle-fusion/absence/workerAssignee?personId=${personId}&lang=${
          i18n.language ?? 'en'
        }`
      ),
    select: (res: AxiosApiResponse<WorkerAssignee[]>) => {
      return res.data.result?.map(val => ({
        value: `${val.assignmentId}`,
        label: val.assignmentName,
        data: val,
      }));
    },
    enabled: !!personId,
  });
  return { workerAssigneeList, isLoading };
};

export default useWorkerAssignee;

