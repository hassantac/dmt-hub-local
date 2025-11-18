import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { uniqBy } from 'lodash';
import useGlobalState from 'states/global.state';
import { IAderpFilterType } from 'types & schemas/aderp/aderp.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import i18n from 'utils/i18n';

const useADERPFilters = () => {
  const { user } = useGlobalState();
  const { data: aderpFiltersList = [], isLoading } = useQuery({
    queryKey: ['aderp/getNtfcsSumm'],
    queryFn: async () =>
      axios.post('/v1/aderp/getNtfcsSumm', {
        sessionLang: i18n.language === 'en' ? 'US' : 'AR',
        empHrmsId: user?.empHrmsId,
      }),
    select: (res: AxiosApiResponse<IAderpFilterType[]>) => {
      const uniqueItems = uniqBy(res.data.result, 'messageType');

      return [
        {
          value: '',
          labelAr: 'الكل',
          labelEn: 'All',
        },
        ...uniqueItems.map(val => ({
          value: val.messageType,
          labelAr: val.displayName,
          labelEn: val.displayName,
        })),
      ];
    },
  });
  return { aderpFiltersList, isLoading };
};

export default useADERPFilters;
