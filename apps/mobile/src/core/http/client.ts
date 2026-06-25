import axios, { AxiosError, type AxiosInstance } from 'axios';
import { env } from '../config/env';
import { AppError, type AppErrorKind } from '../errors/app-error';
import { getToken } from '../storage/secure';

/**
 * Shared axios instance. In React Native axios uses the XHR adapter, which MSW
 * intercepts in mock mode — so this client is identical in mock and live modes.
 */
export const httpClient: AxiosInstance = axios.create({
  baseURL: env.apiUrl,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

httpClient.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => Promise.reject(toAppError(error)),
);

function toAppError(error: AxiosError): AppError {
  if (error.response) {
    const status = error.response.status;
    const kind: AppErrorKind =
      status === 401 || status === 403
        ? 'auth'
        : status === 404
          ? 'notFound'
          : status === 422
            ? 'validation'
            : status >= 500
              ? 'server'
              : 'unknown';
    const data = error.response.data as { message?: string } | undefined;
    return new AppError(kind, data?.message ?? error.message, { status, cause: error });
  }
  if (error.request) {
    return new AppError('network', 'Network request failed. Check your connection.', {
      cause: error,
    });
  }
  return AppError.from(error);
}
