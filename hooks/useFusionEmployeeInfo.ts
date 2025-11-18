import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { IFusionEmployeeType } from 'types & schemas/salaryCertificate/salaryCertificate.types';

const useFusionEmployeeInfo = (personNumber: number) => {
  const {
    data: fusionUser,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['oracle-fusion/fetchEmployeeInfo', personNumber],
    queryFn: async () =>
      axios.get(
        `/v1/oracle-fusion/fetchEmployeeInfo?personNumber=${personNumber}`
      ),
    select: (res: AxiosApiResponse<IFusionEmployeeType[]>) => {
      return res.data.result?.length > 0 ? res.data.result[0] : null;
    },
    enabled: !!personNumber,
  });
  return { fusionUser, isLoading, refetch, isRefetching };
};

export default useFusionEmployeeInfo;
