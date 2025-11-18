import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { IAskCategoryType } from 'types & schemas/askIt/askIt.types';
import { AxiosApiResponse } from 'types & schemas/common.types';

type IParams = {
  categoryId: number | string;
  subCategoryId: number | string;
};

const useAskItItems = ({ categoryId, subCategoryId }: IParams) => {
  const { data: itemsList = [], isLoading } = useQuery({
    queryKey: ['askit/fetchItems', categoryId, subCategoryId],
    queryFn: async () =>
      axios.get(
        `/v1/askit/fetchItems?categoryId=${categoryId}&subCategoryId=${subCategoryId}`
      ),
    select: (res: AxiosApiResponse<IAskCategoryType[]>) => {
      return res.data.result?.map(val => ({
        value: `${val.id}`,
        label: val.name,
      }));
    },
    enabled: Boolean(categoryId && subCategoryId),
  });
  return { itemsList, isLoading };
};

export default useAskItItems;
