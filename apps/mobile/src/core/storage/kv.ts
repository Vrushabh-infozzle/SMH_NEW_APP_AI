import AsyncStorage from '@react-native-async-storage/async-storage';

/** Simple key/value wrapper (cache, flags, react-query persistence). */
export const kv = {
  get: (key: string): Promise<string | null> => AsyncStorage.getItem(key),
  set: (key: string, value: string): Promise<void> => AsyncStorage.setItem(key, value),
  remove: (key: string): Promise<void> => AsyncStorage.removeItem(key),
  getJSON: async <T>(key: string): Promise<T | null> => {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  },
  setJSON: (key: string, value: unknown): Promise<void> =>
    AsyncStorage.setItem(key, JSON.stringify(value)),
};
