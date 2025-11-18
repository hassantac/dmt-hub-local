import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { IPermissionTypeType } from 'types & schemas/requestPermission/requestPermission.types';
import { disableAutoTranslatorHeaders } from 'utils/axiosInterceptor.utils';
import i18n from 'utils/i18n';

type IParams = {
  empId?: number | string;
};

const useTaPermissionsType = ({ empId }: IParams) => {
  const {
    data = {
      taPermissionTypeDropdownList: [],
      taPermissionTypeList: [],
    },
    isLoading,
  } = useQuery({
    queryKey: ['ta/user/permission/fetchTypes', empId],
    queryFn: async () =>
      axios.get(
        `/v1/ta/user/permission/fetchTypes?empId=${empId}`,
        disableAutoTranslatorHeaders
      ),
    select: (res: AxiosApiResponse<IPermissionTypeType[]>) => {
      return {
        taPermissionTypeDropdownList: res?.data?.result?.map(val => ({
          value: `${val.permId}`,
          label: i18n.language === 'ar' ? val.permArabicName : val.permName,
        })),
        taPermissionTypeList: res?.data?.result,
      };
    },
    enabled: !!empId,
  });
  return {
    taPermissionTypeList: data?.taPermissionTypeList,
    taPermissionTypeDropdownList: data?.taPermissionTypeDropdownList,
    isLoading,
  };
};

export default useTaPermissionsType;
