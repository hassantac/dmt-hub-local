import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { DisplayFieldValue } from 'types & schemas/leaveRequests/leaveRequests.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import i18n from 'utils/i18n';

const useDependentDisplayFieldValues = (
  valueSetInfo?: string,
  bindWithValue?: string
) => {
  const { data: dependentFieldValuesList = [], isLoading } = useQuery({
    queryKey: [
      'oracle-fusion/absence/deptendentDisplayFieldValues',
      valueSetInfo,
      bindWithValue,
    ],
    queryFn: async () =>
      axios.get(
        `/v1/oracle-fusion/absence/deptendentDisplayFieldValues?valueSetInfo=${valueSetInfo}&bindWithValue=${bindWithValue}&lang=${
          i18n.language ?? 'en'
        }`
      ),
    select: (res: AxiosApiResponse<DisplayFieldValue[]>) => {
      return res.data.result?.map(val => ({
        value: val.value,
        label: val.displayValue,
      }));
    },
    enabled: !!valueSetInfo && !!bindWithValue,
  });
  return { dependentFieldValuesList, isLoading };
};

export default useDependentDisplayFieldValues;
