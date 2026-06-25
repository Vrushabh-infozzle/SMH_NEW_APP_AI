import './polyfills'; // must come before msw — stubs Web globals Hermes lacks
import { setupServer } from 'msw/native';
import { handlers } from './handlers';

export const server = setupServer(...handlers);

/** Starts MSW (mock mode). Safe to call once at boot; failures degrade gracefully. */
export async function startMockServer(): Promise<void> {
  server.listen({ onUnhandledRequest: 'bypass' });
}
