import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { IMandatoryFields } from 'types & schemas/chairmanTasks/chairmanTasks.types';
import { AxiosApiResponse } from 'types & schemas/common.types';

interface IParamType {
  requestTypeId: number;
}

const useChairmanTaskMandatoryFields = ({ requestTypeId }: IParamType) => {
  const { data: mandatoryFields = [], isLoading } = useQuery({
    queryKey: ['chairmanOffice/stepMandatoryFields', requestTypeId],
    queryFn: async () =>
      axios.get(
        `/v1/chairmanOffice/stepMandatoryFields?requestTypeId=${requestTypeId}`
      ),
    select: (res: AxiosApiResponse<IMandatoryFields[]>) => {
      return res.data.result?.filter(val => val.mandatory);
    },
    enabled: Boolean(requestTypeId),
  });
  return { mandatoryFields, isLoading };
};

export default useChairmanTaskMandatoryFields;
