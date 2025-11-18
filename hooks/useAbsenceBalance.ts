import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AbsenceBalance } from 'types & schemas/leaveRequests/leaveRequests.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import i18n from 'utils/i18n';

const useAbsenceBalance = ({
  absenceTypeId,
  personId,
}: {
  absenceTypeId?: string;
  personId?: number;
}) => {
  const { data: balanceData, isLoading } = useQuery({
    queryKey: ['oracle-fusion/absence/types/balance', absenceTypeId],
    queryFn: async () =>
      axios.get(
        `/v1/oracle-fusion/absence/types/balance?absenceTypeId=${absenceTypeId}&personId=${personId}&lang=${
          i18n.language ?? 'en'
        }`
      ),
    select: (res: AxiosApiResponse<AbsenceBalance>) => {
      return res.data.result;
    },
    enabled: !!absenceTypeId && !!personId,
  });
  return { balanceData, isLoading };
};

export default useAbsenceBalance;
