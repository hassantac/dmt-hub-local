import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { IAskCategoryType } from 'types & schemas/askIt/askIt.types';
import { AxiosApiResponse } from 'types & schemas/common.types';

const useAskItCategories = () => {
  const { data: categoriesList = [], isLoading } = useQuery({
    queryKey: ['askit/fetchCategories'],
    queryFn: async () => axios.get('/v1/askit/fetchCategories'),
    select: (res: AxiosApiResponse<IAskCategoryType[]>) => {
      return res.data.result?.map(val => ({
        value: `${val.id}`,
        label: val.name,
      }));
    },
  });
  return { categoriesList, isLoading };
};

export default useAskItCategories;
