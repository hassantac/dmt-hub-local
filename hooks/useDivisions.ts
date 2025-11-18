import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { IDivisionType } from 'types & schemas/remoteWorkPermission/remoteWorkPermission.types';

const useDivisions = ({
  enabled = true,
  sectorId,
}: {
  enabled: boolean;
  sectorId: string;
}) => {
  const { data: divisionsList = [], isLoading } = useQuery({
    queryKey: ['common/user/divison', sectorId],
    queryFn: async () =>
      axios.get(`/v1/common/user/divison?sectorId=${sectorId}`),
    select: (res: AxiosApiResponse<IDivisionType[]>) => {
      return res?.data?.result?.map(sector => ({
        value: sector.divisionId?.toString(),
        label: sector.divisionNameEn,
      }));
    },
    enabled,
  });
  return {
    divisionsList,
    isLoading,
  };
};

export default useDivisions;
