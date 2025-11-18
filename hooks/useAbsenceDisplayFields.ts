import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { DisplayField } from 'types & schemas/leaveRequests/leaveRequests.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import i18n from 'utils/i18n';

const useAbsenceDisplayFields = (absenceTypeId?: string) => {
  const { data: displayFieldsData, isLoading } = useQuery({
    queryKey: ['oracle-fusion/absence/displayFields', absenceTypeId],
    queryFn: async () =>
      axios.get(
        `/v1/oracle-fusion/absence/displayFields?absenceTypeId=${absenceTypeId}&lang=${
          i18n.language ?? 'en'
        }`
      ),
    select: (res: AxiosApiResponse<DisplayField[]>) => {
      return res.data.result?.length > 0 ? res.data.result[0] : null;
    },
    enabled: !!absenceTypeId,
  });
  return { displayFieldsData, isLoading };
};

export default useAbsenceDisplayFields;
