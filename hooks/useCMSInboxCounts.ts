import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import useGlobalState from 'states/global.state';
import { AxiosApiResponse } from 'types & schemas/common.types';
import i18n from 'utils/i18n';

export const useCMSInboxCounts = () => {
  const { cmsToken } = useGlobalState();

  const {
    data: totalCounts,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['cms/documentInbox/count', 2],
    queryFn: async () =>
      axios.get(`/v1/cms/documentInbox/count`, {
        params: {
          cms_token: cmsToken,
          inboxType: 2,
          language: i18n.language === 'en' ? 'EN' : 'AR',
        },
      }),
    select: (res: AxiosApiResponse<number>) => {
      return res.data.result ?? 0;
    },
    enabled: !!cmsToken,
  });
  return { totalCounts, isLoading, refetch };
};
