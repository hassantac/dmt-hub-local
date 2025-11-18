import { AxiosApiResponse } from 'types & schemas/common.types';
import axios from 'axios';
import useGlobalState from 'states/global.state';

async function FetchFusionToken(
  onSuccess?: VoidFunction,
  onSuccessFail?: VoidFunction,
  onError?: VoidFunction
): Promise<string | null> {
  try {
    const tokenData: AxiosApiResponse<string> = await axios.get(
      `/v1/oracle-fusion/authenticate`,
      {
        headers: {
          disable_auto_translation: true,
        },
      }
    );
    if (tokenData?.data?.status) {
      const token = tokenData?.data?.result;
      axios.defaults.headers.common[
        'oracleFusion-External-Auth'
      ] = `Bearer ${token}`;
      useGlobalState.getState().updateFusionAuth(token);
      if (!!onSuccess) {
        onSuccess();
      }
      return token;
    } else {
      useGlobalState.getState().updateFusionAuth(null);
      delete axios.defaults.headers.common['oracleFusion-External-Auth'];
      if (!!onSuccessFail) {
        onSuccessFail();
      }
      return null;
    }
  } catch (error: any) {
    useGlobalState.getState().updateFusionAuth(null);
     delete axios.defaults.headers.common['oracleFusion-External-Auth'];
    if (!!onError) {
       onError();
     }
    return null;
  }
}

export default FetchFusionToken;
