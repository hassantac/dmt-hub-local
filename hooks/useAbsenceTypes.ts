import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AbsenceType } from 'types & schemas/leaveRequests/leaveRequests.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import i18n from 'utils/i18n';

const useAbsenceTypes = (personId?: number) => {
  const { data: absenceTypesList = [], isLoading } = useQuery({
    queryKey: ['oracle-fusion/absence/types', personId],
    queryFn: async () =>
      axios.get(
        `/v1/oracle-fusion/absence/types?lang=${
          i18n.language ?? 'en'
        }&personId=${personId}`
      ),
    select: (res: AxiosApiResponse<AbsenceType[]>) => {
      return res.data.result?.map(val => ({
        value: `${val.typeId}`,
        label: val.typeName,
        data: val,
      }));
    },
    enabled: !!personId,
  });
  return { absenceTypesList, isLoading };
};

export default useAbsenceTypes;
