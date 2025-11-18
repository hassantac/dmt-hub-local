import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';

const useGptLookupValues = ({
  lookupType = 'AI_TONE',
}: {
  lookupType: 'AI_TONE' | 'AI_IMPROVEMENT_TYPE';
}) => {
  const { data: lookupValues, isLoading } = useQuery({
    queryKey: ['dmthub/fetchLookUpValues', lookupType],
    queryFn: async () =>
      axios.get(`/v1/dmthub/fetchLookUpValues?lookupType=${lookupType}`),
    select: (res: AxiosApiResponse<{ valueEn: string }[]>) => {
      return res.data.result?.map(val => ({
        value: val.valueEn,
        label: val.valueEn,
      }));
    },
  });
  return { lookupValues, isLoading };
};

export default useGptLookupValues;
