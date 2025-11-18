import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { DisplayFieldValue } from 'types & schemas/leaveRequests/leaveRequests.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import i18n from 'utils/i18n';

const useDisplayFieldValues = (valueSetInfo?: string) => {
  const { data: fieldValuesList = [], isLoading } = useQuery({
    queryKey: ['oracle-fusion/absence/displayFieldValues', valueSetInfo],
    queryFn: async () =>
      axios.get(
        `/v1/oracle-fusion/absence/displayFieldValues?valueSetInfo=${valueSetInfo}&lang=${
          i18n.language ?? 'en'
        }`
      ),
    select: (res: AxiosApiResponse<DisplayFieldValue[]>) => {
      return res.data.result?.map(val => ({
        value: val.value,
        label: val.displayValue,
      }));
    },
    enabled: !!valueSetInfo,
  });
  return { fieldValuesList, isLoading };
};

export default useDisplayFieldValues;
