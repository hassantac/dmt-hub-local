import { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import useDialogState from 'states/dialog.state';
import { AxiosErrorResponse } from 'types & schemas/common.types';
import RefreshToken from './refreshToken';
import { QueryClient } from '@tanstack/react-query';
import { removeLoggedInUserSession } from './biometric.utils';
import useGlobalState from 'states/global.state';
import { removeSession, removeTokenWithApi } from './session';
import { appUnsubscribeFromTopic } from './firebase.utils';
import { switchKeysBasedOnLanguage } from './translation.utils';
import i18n from './i18n';
import { router } from 'expo-router';
import RefreshCmsToken from './getCmsUser';
import FetchFusionToken from './fetchFusionToken';
interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let isRefreshing = false;
let failedQueue: {
  resolve: (token: string) => void;
  reject: (error: any) => void;
}[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });

  failedQueue = [];
};

let isCmsRefreshing = false;
let failedCmsQueue: {
  resolve: (token: string) => void;
  reject: (error: any) => void;
}[] = [];

const processCmsQueue = (error: any, token: string | null = null) => {
  failedCmsQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });

  failedCmsQueue = [];
};

let isFusionRefreshing = false;
let failedFusionQueue: {
  resolve: (token: string) => void;
  reject: (error: any) => void;
}[] = [];

const processFusionQueue = (error: any, token: string | null = null) => {
  failedCmsQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });

  failedCmsQueue = [];
};

// We'll store the queryClient reference here
let queryClientRef: QueryClient | null = null;

// Function to set the queryClient reference
export function setQueryClientForAxios(queryClient: QueryClient) {
  queryClientRef = queryClient;
}

// Logout function
export async function logoutUser() {
  if (queryClientRef) {
    queryClientRef.clear();
  }
  await appUnsubscribeFromTopic();
  await removeLoggedInUserSession();
  router.dismissAll();
  useGlobalState.getState().clearUserData();
  await removeTokenWithApi();
  await removeSession();
}

const routesToSkip401 = [
  '/authenticate',
  '/v1/userProfile/getUserProfile',
  '/refreshToken',
  '/logout',
];
const routesToSkipExceptionMessage = [
  '/v1/cms/authenticate',
  '/logout',
  '/uaePass/redirect',
  '/v1/rasid/fetchDisortions',
  //Home Page Apis
  '/v1/chairmanOffice/showCDWidgetPrivilege',
  '/v1/chairmanOffice/count',
  '/v1/taskManagement/showUSWidgetPrivilege',
  '/v1/taskManagement/widget/count',
  '/v1/announcements/list',
  '/v1/dashboard/inbox/list',
  '/v1/cms/documentInbox/count',
  '/v1/calendar/isAllow',
  '/v1/calendar/meeting/counts',
  '/v1/taskManagement/task/counts',
  '/v1/user-todo-list/count',
  '/v1/ta/inbox',
  '/v1/hearing-inbox/vote/count',
  '/v1/dmthub/inbox/count',
  'ta/user/fetch',
  'remoteAttendance/remoteAttendanceAccess',
  'geoLocationAttendance/geofencingAttendanceAccess',
  '/v1/drive-safe/mark-in/status',
  'aderp/getNtfcsCount',
  'aderp/inbox/visibility',
  'v1/oracle-fusion/task/list',
];

const updateCmsConfig = (
  config: CustomAxiosRequestConfig,
  newToken: string
) => {
  if (config?.params && !!config?.params?.['cms_token'])
    config.params = {
      ...config.params,
      cms_token: newToken,
    };

  if (!!config?.data) {
    if (
      typeof config?.data === 'object' &&
      Object.prototype.hasOwnProperty.call(config.data, 'cmsToken')
    ) {
      config.data = {
        ...config.data,
        cmsToken: newToken,
      };
    } else if (typeof config?.data === 'string') {
      try {
        const parsed = JSON.parse(config.data);
        if (parsed?.cmsToken) parsed.cmsToken = newToken;
        config.data = JSON.stringify(parsed);
      } catch {}
    }
  }
};

export function setupAxiosInterceptors(axiosInstance: AxiosInstance): void {
  axiosInstance.interceptors.response.use(response => {
    const disableAutoTranslator = Boolean(
      response?.request?._headers?.['disable_auto_translation']
    );

    if (disableAutoTranslator) return response;

    response.data = switchKeysBasedOnLanguage(response.data);
    return response;
  });

  axiosInstance.interceptors.response.use(
    response => response,
    async (error: AxiosErrorResponse) => {
      const originalRequest = error?.config as CustomAxiosRequestConfig;

      const isMatchingRouteToSkip = routesToSkip401.some(route =>
        originalRequest?.url?.includes(route)
      );

      if (isMatchingRouteToSkip) {
        return Promise.reject(error);
      }

      const isCmsRequest =
        originalRequest?.url?.includes('/v1/cms') &&
        !originalRequest?.url?.includes('/v1/oracle-fusion/authenticate');

      const isFusionRequest =
        originalRequest?.url?.includes('/v1/oracle-fusion') &&
        !originalRequest?.url?.includes('/v1/cms/authenticate');

      if (error?.response?.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then(token => {
              originalRequest!.headers['Authorization'] = 'Bearer ' + token;
              return axiosInstance(originalRequest!);
            })
            .catch(err => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const newToken = await RefreshToken();
          if (newToken) {
            axiosInstance.defaults.headers.common['Authorization'] =
              'Bearer ' + newToken;
            originalRequest.headers['Authorization'] = 'Bearer ' + newToken;
            processQueue(null, newToken);
            return axiosInstance(originalRequest);
          } else {
            processQueue(new Error('Could not refresh token'));
            await logoutUser();
            return Promise.reject(error);
          }
        } catch (refreshError: any) {
          if (refreshError?.response?.status === 401) {
            await logoutUser();
          }
          processQueue(refreshError);
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      } else if (error?.response?.status === 401 && originalRequest._retry) {
      } else if (
        isCmsRequest &&
        error?.response?.status === 402 &&
        !originalRequest._retry
      ) {
        if (isCmsRefreshing) {
          return new Promise((resolve, reject) => {
            failedCmsQueue.push({ resolve, reject });
          })
            .then(token => {
              updateCmsConfig(originalRequest, token as string);
              return axiosInstance(originalRequest!);
            })
            .catch(err => Promise.reject(err));
        }

        originalRequest._retry = true;
        isCmsRefreshing = true;

        try {
          const newToken = await RefreshCmsToken();
          if (newToken) {
            updateCmsConfig(originalRequest, newToken);
            processCmsQueue(null, newToken);
            return axiosInstance(originalRequest);
          } else {
            processCmsQueue(new Error('Could not refresh token'));
            return Promise.reject(error);
          }
        } catch (refreshError: any) {
          processCmsQueue(refreshError);
          return Promise.reject(refreshError);
        } finally {
          isCmsRefreshing = false;
        }
      } else if (
        isCmsRequest &&
        error?.response?.status === 402 &&
        originalRequest._retry
      ) {
      } else if (
        isFusionRequest &&
        error?.response?.status === 402 &&
        !originalRequest._retry
      ) {
        if (isFusionRefreshing) {
          return new Promise((resolve, reject) => {
            failedFusionQueue.push({ resolve, reject });
          })
            .then(token => {
              originalRequest!.headers['oracleFusion-External-Auth'] =
                'Bearer ' + token;
              return axiosInstance(originalRequest!);
            })
            .catch(err => Promise.reject(err));
        }

        originalRequest._retry = true;
        isFusionRefreshing = true;

        try {
          const newToken = await FetchFusionToken();
          if (newToken) {
            axiosInstance.defaults.headers.common[
              'oracleFusion-External-Auth'
            ] = 'Bearer ' + newToken;
            originalRequest.headers['oracleFusion-External-Auth'] =
              'Bearer ' + newToken;
            processFusionQueue(null, newToken);
            return axiosInstance(originalRequest);
          } else {
            processFusionQueue(new Error('Could not refresh token'));
            return Promise.reject(error);
          }
        } catch (refreshError: any) {
          processFusionQueue(refreshError);
          return Promise.reject(refreshError);
        } finally {
          isFusionRefreshing = false;
        }
      } else if (
        isFusionRequest &&
        error?.response?.status === 402 &&
        originalRequest._retry
      ) {
      } else if (
        !routesToSkipExceptionMessage.some(route =>
          originalRequest?.url?.includes(route)
        ) &&
        (!!error?.response?.data.error ||
          !!error?.response?.data?.errorDescription)
      ) {
        useDialogState.getState().setErrorDialog({
          open: true,
          message:
            (i18n.language === 'ar'
              ? error.response.data.error?.message_Ar
              : error.response.data.error?.message_En) ||
            error?.response?.data?.errorDescription!,
        });
      }

      return Promise.reject(error);
    }
  );
}

export const disableAutoTranslatorHeaders = {
  headers: {
    disable_auto_translation: true,
  },
};
