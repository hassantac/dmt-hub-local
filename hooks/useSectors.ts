import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ISectorsType } from 'types & schemas/remoteWorkPermission/remoteWorkPermission.types';

const useSectors = ({ enabled = true }: { enabled: boolean }) => {
  const { data: sectorsList = [], isLoading } = useQuery({
    queryKey: ['common/user/sector'],
    queryFn: async () => axios.get(`/v1/common/user/sector`),
    select: (res: AxiosApiResponse<ISectorsType[]>) => {
      return res?.data?.result?.map(sector => ({
        value: sector.sectorId?.toString(),
        label: sector.sectorNameEn,
      }));
    },
    enabled,
  });
  return {
    sectorsList,
    isLoading,
  };
};

export default useSectors;
