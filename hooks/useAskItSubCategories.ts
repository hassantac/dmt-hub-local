import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { IAskCategoryType } from 'types & schemas/askIt/askIt.types';
import { AxiosApiResponse } from 'types & schemas/common.types';

type IParams = {
  categoryId: number | string;
};

const useAskItSubCategories = ({ categoryId }: IParams) => {
  const { data: subCategoriesList = [], isLoading } = useQuery({
    queryKey: ['askit/fetchSubCategories', categoryId],
    queryFn: async () =>
      axios.get(`/v1/askit/fetchSubCategories?categoryId=${categoryId}`),
    select: (res: AxiosApiResponse<IAskCategoryType[]>) => {
      return res.data.result?.map(val => ({
        value: `${val.id}`,
        label: val.name,
      }));
    },
    enabled: !!categoryId,
  });
  return { subCategoriesList, isLoading };
};

export default useAskItSubCategories;
