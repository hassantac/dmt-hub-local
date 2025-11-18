import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ISalaryLetterType } from 'types & schemas/salaryCertificate/salaryCertificate.types';

const useSalaryLetterTypes = (personId?: number) => {
  const { data: letterTypes = [], isLoading } = useQuery({
    queryKey: ['oracle-fusion/salary/letters/types', personId],
    queryFn: async () =>
      axios.get(`/v1/oracle-fusion/salary/letters/types?personId=${personId}`),
    select: (res: AxiosApiResponse<ISalaryLetterType[]>) => {
      return res.data.result?.map(val => ({
        value: val.typeId?.toString(),
        label: val.type,
      }));
    },
    enabled: Boolean(personId),
  });
  return { letterTypes, isLoading };
};

export default useSalaryLetterTypes;
