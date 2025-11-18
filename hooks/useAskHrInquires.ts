import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { ICommonEnumType } from 'types & schemas/askHr/askHr.types';
import { AxiosApiResponse } from 'types & schemas/common.types';

type IParamsType = {
  sectionId?: string;
};

const useAskHrInquiries = ({ sectionId }: IParamsType) => {
  const { data: inquiriesList = [], isLoading } = useQuery({
    queryKey: ['askhr/fetchInquireyType', sectionId],
    queryFn: async () =>
      axios.get(`/v1/askhr/fetchInquireyType?lookupId=${sectionId}`),
    select: (res: AxiosApiResponse<ICommonEnumType[]>) => {
      return res.data.result?.map(val => ({
        value: `${val.id}`,
        label: val.valueEn,
      }));
    },
    enabled: !!sectionId,
  });
  return { inquiriesList, isLoading };
};

export default useAskHrInquiries;
