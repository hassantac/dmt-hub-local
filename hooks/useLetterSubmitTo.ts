import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ILetterSubmitToType } from 'types & schemas/salaryCertificate/salaryCertificate.types';

const useLetterSubmitTo = () => {
  const { data: submitToList = [], isLoading } = useQuery({
    queryKey: ['oracle-fusion/salary/letters/submitTo'],
    queryFn: async () => axios.get(`/v1/oracle-fusion/salary/letters/submitTo`),
    select: (res: AxiosApiResponse<ILetterSubmitToType[]>) => {
      return res.data.result?.map(val => ({
        value: val.code,
        label: val.tilte,
      }));
    },
  });
  return { submitToList, isLoading };
};

export default useLetterSubmitTo;
