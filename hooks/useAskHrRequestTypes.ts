import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { ICommonEnumType } from 'types & schemas/askHr/askHr.types';
import { AxiosApiResponse } from 'types & schemas/common.types';

type IParamsType = {
  orgId?: number;
};

const useAskHrRequestTypes = ({ orgId }: IParamsType) => {
  const { data: requestTypesList = [], isLoading } = useQuery({
    queryKey: ['askhr/fetchRequestType', orgId],
    queryFn: async () => axios.get(`/v1/askhr/fetchRequestType`),
    select: (res: AxiosApiResponse<ICommonEnumType[]>) => {
      return res.data.result?.map(val => ({
        value: `${val.id}`,
        label: val.valueEn,
      }));
    },
    enabled: orgId === 5 || orgId === 4,
  });
  return { requestTypesList, isLoading };
};

export default useAskHrRequestTypes;
