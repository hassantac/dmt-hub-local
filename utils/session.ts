import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

export const getSession = async () => {
  const jwt = (await SecureStore.getItemAsync('app_jwt')) as string;
  const refreshToken = (await SecureStore.getItemAsync(
    'app_refresh_jwt'
  )) as string;
  return { jwt, refreshToken };
};

export const addSession = async (token: string, refreshToken: string) => {
  await SecureStore.setItemAsync('app_jwt', token);
  await SecureStore.setItemAsync('app_refresh_jwt', refreshToken);
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  return;
};

export const removeTokenWithApi = async () => {
  const { jwt, refreshToken } = await getSession();
  await axios.post('/logout', {
    accessToken: jwt,
    refreshToken: refreshToken,
  });
};

export const removeSession = async () => {
  await SecureStore.deleteItemAsync('app_jwt');
  await SecureStore.deleteItemAsync('app_refresh_jwt');
  delete axios.defaults.headers.common['Authorization'];
   delete axios.defaults.headers.common['oracleFusion-External-Auth'];
};