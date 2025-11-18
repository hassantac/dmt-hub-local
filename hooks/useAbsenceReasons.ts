import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AbsenceReason } from 'types & schemas/leaveRequests/leaveRequests.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import i18n from 'utils/i18n';

const useAbsenceReasons = (absenceTypeId?: string) => {
  const { data: reasonsList = [], isLoading } = useQuery({
    queryKey: ['oracle-fusion/absence/reasons', absenceTypeId],
    queryFn: async () =>
      axios.get(
        `/v1/oracle-fusion/absence/reasons?absenceTypeId=${absenceTypeId}&lang=${
          i18n.language ?? 'en'
        }`
      ),
    select: (res: AxiosApiResponse<AbsenceReason[]>) => {
      return res.data.result?.map(val => ({
        value: `${val.value}`,
        label: val.displayValue,
        data: val,
      }));
    },
    enabled: !!absenceTypeId,
  });
  return { reasonsList, isLoading };
};

export default useAbsenceReasons;
