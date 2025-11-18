import { AxiosApiResponse } from 'types & schemas/common.types';
import { addSession, getSession } from './session';
import { ILoginResponseType } from 'types & schemas/auth/auth.types';
import axios from 'axios';
import { SAEED_AUTH_KEY } from 'config';

async function RefreshToken(): Promise<string | null> {
  try {
    const { jwt, refreshToken } = await getSession();

    if (jwt && refreshToken) {
      const refreshData: AxiosApiResponse<ILoginResponseType> =
        await axios.post(
          `/refreshToken`,
          { accessToken: jwt, refreshToken: refreshToken },
          {
            headers: {
              Authorization: `Bearer ${jwt}`,
              'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
            },
          }
        );
      if (refreshData?.data?.status) {
        const newAccessToken = refreshData.data.result.accessToken;
        const newRefreshToken = refreshData.data.result.refreshToken;
        await addSession(newAccessToken, newRefreshToken);
        return newAccessToken;
      } else {
        return null;
      }
    } else {
      return null;
    }
  } catch (error: any) {
    if (error?.response?.status === 401) {
      return null;
    } else {
      const { jwt } = await getSession();
      return jwt;
    }
  }
}

export default RefreshToken;
