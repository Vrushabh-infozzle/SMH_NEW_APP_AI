import { Stack } from 'expo-router';
import { AppProviders } from '@/core/providers/AppProviders';
import { useAppFonts } from '@/core/theme/fonts';
import { env } from '@/core/config/env';
import { httpClient } from '@/core/http/client';
import { mockAdapter } from '@/mocks/mock-adapter';

// Resilience (mock/demo build): log JS errors instead of letting an unhandled one
// crash the release app. Revisit for production hardening (M10).
const __errUtils = (globalThis as unknown as {
  ErrorUtils?: { setGlobalHandler?: (h: (e: unknown, isFatal?: boolean) => void) => void };
}).ErrorUtils;
__errUtils?.setGlobalHandler?.((e, isFatal) => {
  // eslint-disable-next-line no-console
  console.warn('[GlobalError]', isFatal ? 'fatal:' : '', (e as { message?: string })?.message ?? e);
});

// Mock-first: route all axios requests through the in-app mock adapter (reliable on RN,
// unlike MSW). Flip EXPO_PUBLIC_API_MODE=live to hit the real backend with no other change.
if (env.isMock) {
  httpClient.defaults.adapter = mockAdapter;
}

export default function RootLayout() {
  useAppFonts(); // loads in background; text falls back until ready

  return (
    <AppProviders>
      <Stack screenOptions={{ headerShown: false, animation: 'fade_from_bottom' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="player" options={{ presentation: 'modal' }} />
        <Stack.Screen name="guide" options={{ presentation: 'modal' }} />
      </Stack>
    </AppProviders>
  );
}
