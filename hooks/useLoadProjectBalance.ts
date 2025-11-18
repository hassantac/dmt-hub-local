import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import i18n from 'utils/i18n';

export interface ProjectBalanceResponse {
  balanceUom: string;
  balanceUomCd: string;
  balance: string;
  formattedBalance: string;
}

export interface LoadProjectBalanceRequest {
  absenceTypeId: number;
  personId: number;
  legalEntityId: number;
  duration: string;
  startDate: string;
  startTime: string;
  startDateDuration: string;
  endDate: string;
  endTime: string;
  endDateDuration: string;
  uom: string;
}

const useLoadProjectBalance = () => {
  const { mutate, data, isPending } = useMutation({
    mutationFn: async (requestData: LoadProjectBalanceRequest) => {
      return axios.post('/v1/oracle-fusion/absence/loadProjectBalance', {
        ...requestData,
        lang: i18n.language ?? 'en',
      });
    },
    onSuccess: (res: AxiosApiResponse<ProjectBalanceResponse>) => {
      return res.data.result;
    },
  });

  return {
    loadProjectBalance: mutate,
    projectBalanceData: data?.data?.result,
    isLoadingBalance: isPending,
  };
};

export default useLoadProjectBalance;
