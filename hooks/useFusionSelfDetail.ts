import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { IFusionSelfDetailType } from 'types & schemas/salaryCertificate/salaryCertificate.types';

const useFusionSelfDetail = () => {
  const {
    data: fusionSelfDetail,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['oracle-fusion/fetchSelfDetail'],
    queryFn: async () => axios.get(`/v1/oracle-fusion/fetchSelfDetail`),
    select: (res: AxiosApiResponse<IFusionSelfDetailType[]>) => {
      return res.data.result?.length > 0 ? res.data.result[0] : null;
    },
  });
  return { fusionSelfDetail, isLoading, refetch, isRefetching };
};

export default useFusionSelfDetail;
