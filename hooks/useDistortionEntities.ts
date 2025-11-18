import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  AxiosApiResponse,
  ICommonOptionsType,
} from 'types & schemas/common.types';

const useDistortionEntities = () => {
  const { data: distortionEntitiesList = [], isLoading } = useQuery({
    queryKey: ['rasid/fetchDistortionEntities'],
    queryFn: async () => axios.get('/v1/rasid/fetchDistortionEntities'),
    select: (res: AxiosApiResponse<ICommonOptionsType[]>) => {
      return res.data.result?.map(val => ({
        value: `${val.id}`,
        label: val.nameEn,
      }));
    },
  });
  return { distortionEntitiesList, isLoading };
};

export default useDistortionEntities;
