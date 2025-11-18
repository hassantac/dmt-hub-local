import axios from 'axios';
import useGlobalState from 'states/global.state';
import { AxiosApiResponse } from 'types & schemas/common.types';

async function RefreshCmsToken(
  onSuccess?: VoidFunction,
  onSuccessFail?: VoidFunction,
  onError?: VoidFunction
): Promise<string | null> {
  try {
    const refreshData: AxiosApiResponse<string> = await axios.get(
      `/v1/cms/authenticate`,
      {
        headers: {
          disable_auto_translation: true,
        },
      }
    );

    if (refreshData?.data?.status) {
      useGlobalState.getState().updateCmsToken(refreshData?.data?.result);
      if (!!onSuccess) {
        onSuccess();
      }
      return refreshData?.data?.result;
    } else {
      useGlobalState.getState().updateCmsToken('');
      if (!!onSuccessFail) {
        onSuccessFail();
      }
      return null;
    }
  } catch (error) {
    if (!!onError) {
      onError();
    }
    return null;
  }
}

export default RefreshCmsToken;
