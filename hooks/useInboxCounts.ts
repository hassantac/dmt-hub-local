import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ITAInboxResponseType } from 'types & schemas/inbox/inbox.types';
import i18n from 'utils/i18n';

export const useDmtInboxCounts = () => {
  const {
    data: totalCounts = 0,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['dmthub/inbox/count'],
    queryFn: async () => axios.get(`/v1/dmthub/inbox/count`),
    select: (res: AxiosApiResponse<number>) => {
      return res.data.result || 0;
    },
  });
  return { totalCounts, isLoading, refetch };
};

export const useHearingInboxCounts = () => {
  const {
    data: totalCounts = 0,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['hearing-inbox/vote/count'],
    queryFn: async () => axios.get(`/v1/hearing-inbox/vote/count`),
    select: (res: AxiosApiResponse<number>) => {
      return res.data.result || 0;
    },
  });
  return { totalCounts, isLoading, refetch };
};

export const useTAInboxCounts = ({
  taEmployeeId,
}: {
  taEmployeeId: number;
}) => {
  const {
    data: totalCounts = 0,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['ta/inbox/count', taEmployeeId],
    queryFn: async () => axios.get(`/v1/ta/inbox?taEmployeeId=${taEmployeeId}`),
    select: (res: AxiosApiResponse<ITAInboxResponseType>) => {
      const result = res.data.result?.inboxList
        ? res?.data?.result?.inboxList?.length
        : 0;
      return result;
    },
    enabled: Boolean(taEmployeeId),
  });
  return { totalCounts, isLoading, refetch };
};

export const useAderpCount = ({
  empHrmsId,
  enabled = true,
}: {
  empHrmsId?: number;
  enabled?: boolean;
}) => {
  const {
    data: totalCounts = 0,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['aderp/getNtfcsCount'],
    queryFn: async () =>
      axios.post(`/v1/aderp/getNtfcsCount`, {
        empHrmsId: empHrmsId,
        sessionLang: i18n.language === 'en' ? 'US' : 'AR',
      }),
    select: (res: AxiosApiResponse<{ count: string }>) => {
      return res.data.result?.count ? +res.data.result?.count : 0;
    },
    enabled: Boolean(enabled && !!empHrmsId),
  });
  return { totalCounts, isLoading, refetch, isRefetching };
};

export const useFusionCount = ({ enabled = true }: { enabled?: boolean }) => {
  const {
    data: totalCounts = 0,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['oracle-fusion/task/count'],
    queryFn: async () =>
      axios.get(`/v1/oracle-fusion/task/list?offSet=0&maxRows=5`),
    select: (res: AxiosApiResponse<{ totalResults: string }>) => {
      return res.data.result?.totalResults ? +res.data.result?.totalResults : 0;
    },
    enabled: enabled,
  });
  return { totalCounts, isLoading, refetch, isRefetching };
};
