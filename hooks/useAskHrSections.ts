import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { ICommonEnumType } from 'types & schemas/askHr/askHr.types';
import { AxiosApiResponse } from 'types & schemas/common.types';

const useAskHrSections = () => {
  const { data: sectionsList = [], isLoading } = useQuery({
    queryKey: ['askhr/fetchExpectdSection'],
    queryFn: async () => axios.get('/v1/askhr/fetchExpectdSection'),
    select: (res: AxiosApiResponse<ICommonEnumType[]>) => {
      return res.data.result?.map(val => ({
        value: `${val.id}`,
        label: val.valueEn,
      }));
    },
  });
  return { sectionsList, isLoading };
};

export default useAskHrSections;
