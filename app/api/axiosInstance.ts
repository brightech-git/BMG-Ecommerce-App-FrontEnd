import axios from 'axios';
import { CommonActions } from '@react-navigation/native';
import { API_BASE_URL } from '@env';
import { AsyncStorageHelper } from '../utils/AsyncStorageHelper';
import { navigationRef } from '../Navigations/navigationRef';
import { showGlobalAlert } from '../components/commoncomponents/GlobalAlert';
import store from '../redux/store';
import { logout } from '../redux/reducer/authReducer';

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
});
console.log('[axiosInstance] Base URL:', API_BASE_URL);

let _token: string | null = null;

export const setAuthToken = (token: string | null) => {
  _token = token;
};

export const getInMemoryToken = () => _token;


axiosInstance.interceptors.request.use(async (config) => {
  let token = _token;
  if (!token) {
    // AsyncStorageHelper.removeToken(); // Clear any stale token in storage
    token = await AsyncStorageHelper.getToken();
    if (token) _token = token;
  }
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
    console.log('[axiosInstance] Authorization header:', config.headers['Authorization']);
  } else {
    console.log('[axiosInstance] No token found — Authorization header not set.');
  }
  // console.log('[axiosInstance] Request URL:', (config.baseURL ?? '') + (config.url ?? ''));
  return config;
});


let _sessionExpiredHandled = false;

const handleSessionExpired = () => {
  if (_sessionExpiredHandled) return;
  _sessionExpiredHandled = true;

  store.dispatch(logout());

  // Navigate straight away — don't wait for the alert to be dismissed.
  // Land on Home (not a forced SignIn wall) so the user can keep browsing as a guest.
  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: 'DrawerNavigation' }] })
    );
  }

  showGlobalAlert({
    type: 'warning',
    title: 'Login expired',
    message: 'Please login and continue shopping.',
  });


  _sessionExpiredHandled = false;
};

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 || error?.response?.status === 403) {
      const authorization = error?.config?.headers?.Authorization;
      // Guest failures must not clear the product cache. Also ignore responses
      // from an older session after logout or a new login.
      if (!_token || authorization !== `Bearer ${_token}`) {
        return Promise.reject(error);
      }
      if (error?.config?.alertOnSessionExpired) {
        console.log('[axiosInstance] 401/403 on a user action — session expired, logging out.');
        handleSessionExpired();
      } else {
        // A background/page-load read (product detail, rate, reviews, etc.)
        // hit a stale token. Clear it quietly — don't interrupt browsing
        // with the "Login expired" alert; the user gets prompted only when
        // they actually try to do something that needs auth.
        console.log('[axiosInstance] 401/403 on a background read — clearing stale session silently.');
        store.dispatch(logout());
      }
    }
    return Promise.reject(error);
  }
);
