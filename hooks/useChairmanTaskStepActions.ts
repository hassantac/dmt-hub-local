import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { IStepActionType } from 'types & schemas/chairmanTasks/chairmanTasks.types';
import { AxiosApiResponse } from 'types & schemas/common.types';

const useChairmanTaskStepActions = (stepId: number) => {
  const {
    data = {
      actionsList: [],
      actionsListDropDown: [],
    },
    isLoading,
  } = useQuery({
    queryKey: ['chairmanOffice/stepActions', stepId],
    queryFn: async () =>
      axios.get(`/v1/chairmanOffice/stepActions?stepId=${stepId}`),
    select: (res: AxiosApiResponse<IStepActionType[]>) => {
      return {
        actionsList: res?.data?.result,
        actionsListDropDown: res?.data?.result?.map(val => ({
          value: `${val.actionId}`,
          label: val.actionNameEn,
        })),
      };
    },
    enabled: Boolean(stepId),
  });
  return {
    actionsList: data?.actionsList ?? [],
    actionsListDropDown: data?.actionsListDropDown ?? [],
    isLoading,
  };
};

export default useChairmanTaskStepActions;
