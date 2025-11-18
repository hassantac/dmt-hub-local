import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { IAderpProfileType } from 'types & schemas/aderp/aderp.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import i18n from 'utils/i18n';

type IPropsType = {
  empHrmsId: string;
  orgId: string;
};

const useAderpUser = ({ empHrmsId, orgId }: IPropsType) => {
  const {
    data: aderpUSer,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['aderp/getPersonInfo', empHrmsId, orgId],
    queryFn: async () =>
      axios.post(`/v1/aderp/getPersonInfo`, {
        sessionLang: i18n.language === 'en' ? 'US' : 'AR',
        empHrmsId: empHrmsId,
        orgId: orgId,
      }),
    select: (res: AxiosApiResponse<IAderpProfileType>) => {
      return res.data.result;
    },
    enabled: Boolean(!!empHrmsId && !!orgId),
  });
  return { aderpUSer, isLoading, refetch, isRefetching };
};

export default useAderpUser;
