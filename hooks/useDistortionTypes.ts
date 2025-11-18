import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  AxiosApiResponse,
  ICommonOptionsType,
} from 'types & schemas/common.types';

const useDistortionTypes = ({ distId = '' }: { distId: string }) => {
  const { data: distortionTypesList = [], isLoading } = useQuery({
    queryKey: ['rasid/fetchDistortionTypes', distId],
    queryFn: async () =>
      axios.get(`/v1/rasid/fetchDistortionTypes?distId=${distId}`),
    select: (res: AxiosApiResponse<ICommonOptionsType[]>) => {
      return res.data.result?.map(val => ({
        value: `${val.id}`,
        label: val.nameEn,
      }));
    },
    enabled: !!distId,
  });
  return { distortionTypesList, isLoading };
};

export default useDistortionTypes;
