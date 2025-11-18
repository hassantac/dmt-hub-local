import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { ITAReasonType } from 'types & schemas/addManual/addManual.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import i18n from 'utils/i18n';

const useTaReasons = () => {
  const {
    data = {
      taReasonDropdownList: [],
      taReasonList: [],
    },
    isLoading,
  } = useQuery({
    queryKey: ['ta/fetchTAReason'],
    queryFn: async () => axios.get(`/v1/ta/fetchTAReason`),
    select: (res: AxiosApiResponse<ITAReasonType[]>) => {
      return {
        taReasonDropdownList: res?.data?.result?.map(val => ({
          value: `${val.reasonCode}`,
          label: i18n.language === 'ar' ? val.reasonArabicName : val.reasonName,
        })),
        taReasonList: res?.data?.result,
      };
    },
  });
  return {
    taReasonList: data?.taReasonList,
    taReasonDropdownList: data?.taReasonDropdownList,
    isLoading,
  };
};

export default useTaReasons;
