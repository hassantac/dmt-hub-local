import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import i18n from 'utils/i18n';

export interface CalculateDurationResponse {
  count: string;
  totalDuration: string;
  assignmentId: string;
  duration: string;
}

interface UseCalculateDurationParams {
  personId?: number;
  absenceTypeId?: string;
  startDateTime?: string;
  endDateTime?: string;
  uom?: string;
}

const useCalculateDuration = ({
  personId,
  absenceTypeId,
  startDateTime,
  endDateTime,
  uom,
}: UseCalculateDurationParams) => {
  const { data, isLoading } = useQuery({
    queryKey: [
      'oracle-fusion/absence/calcDuration',
      personId,
      absenceTypeId,
      startDateTime,
      endDateTime,
      uom,
    ],
    queryFn: async () => {
      const params = new URLSearchParams({
        personId: personId?.toString() || '',
        absenceTypeId: absenceTypeId || '',
        startDateTime: startDateTime || '',
        endDateTime: endDateTime || '',
        uom: uom || '',
        lang: i18n.language ?? 'en',
      });
      return axios.get(`/v1/oracle-fusion/absence/calcDuration?${params}`);
    },
    select: (res: AxiosApiResponse<CalculateDurationResponse[]>) => {
      return res.data.result?.[0];
    },
    enabled:
      !!personId &&
      !!absenceTypeId &&
      !!startDateTime &&
      !!endDateTime &&
      !!uom,
  });

  return { durationData: data, isLoadingDuration: isLoading };
};

export default useCalculateDuration;
