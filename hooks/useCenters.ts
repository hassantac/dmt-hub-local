import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ICenterType } from 'types & schemas/remoteWorkPermission/remoteWorkPermission.types';

const useCenters = ({ enabled = true }: { enabled: boolean }) => {
  const { data: centersList = [], isLoading } = useQuery({
    queryKey: ['common/lookup/fetchCenter'],
    queryFn: async () => axios.get(`/v1/common/lookup/fetchCenter`),
    select: (res: AxiosApiResponse<ICenterType[]>) => {
      return res?.data?.result?.map(sector => ({
        value: sector.id?.toString(),
        label: sector.valueEn,
      }));
    },
    enabled,
  });
  return {
    centersList,
    isLoading,
  };
};

export default useCenters;
