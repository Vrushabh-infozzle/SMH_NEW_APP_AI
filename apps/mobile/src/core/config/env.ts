/** Runtime configuration. Mock-first: defaults to the in-app mock API. */
export type ApiMode = 'mock' | 'live';

const mode = ((process.env.EXPO_PUBLIC_API_MODE as ApiMode) ?? 'mock') satisfies ApiMode;

export const env = {
  apiMode: mode,
  isMock: mode === 'mock',
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? 'https://api.starmagic.dev/api/v1',
  appName: 'Star Magic',
} as const;
