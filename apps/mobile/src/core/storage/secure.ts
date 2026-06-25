import * as SecureStore from 'expo-secure-store';

const ACCESS = 'sm.access';
const REFRESH = 'sm.refresh';

export const getToken = (): Promise<string | null> => SecureStore.getItemAsync(ACCESS);
export const getRefreshToken = (): Promise<string | null> => SecureStore.getItemAsync(REFRESH);

export const setTokens = async (access: string, refresh?: string): Promise<void> => {
  await SecureStore.setItemAsync(ACCESS, access);
  if (refresh) await SecureStore.setItemAsync(REFRESH, refresh);
};

export const clearTokens = async (): Promise<void> => {
  await SecureStore.deleteItemAsync(ACCESS);
  await SecureStore.deleteItemAsync(REFRESH);
};
