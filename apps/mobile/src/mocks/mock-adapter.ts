import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { delay, scenarios, LATENCY } from './scenarios';
import { allRoutes } from './routes';

/**
 * Custom axios adapter for mock mode. Intercepts at the axios layer (pure JS) — unlike
 * MSW, which depends on browser XHR/Web APIs that Hermes/React Native lacks. 100% reliable
 * on-device. Routes live in ./routes and resolve the existing fixtures.
 */
function safeParse(d: unknown): unknown {
  try {
    return typeof d === 'string' ? JSON.parse(d) : d;
  } catch {
    return undefined;
  }
}

function makeResponse(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
): AxiosResponse {
  return { data, status, statusText: status < 400 ? 'OK' : 'Error', headers: {}, config };
}

export const mockAdapter: AxiosAdapter = async (config): Promise<AxiosResponse> => {
  const url = config.url ?? '';
  const method = (config.method ?? 'get').toUpperCase();
  const body = safeParse(config.data);

  await delay(LATENCY[scenarios.get()]);

  if (scenarios.get() === 'error') {
    return makeResponse(config, 500, { message: 'Mock error scenario' });
  }

  for (const route of allRoutes) {
    if (route.method !== method) continue;
    const match = url.match(route.pattern);
    if (!match) continue;
    const { status = 200, data } = route.handle({
      url,
      method,
      body,
      params: match.groups ?? {},
    });
    return makeResponse(config, status, data);
  }

  return makeResponse(config, 404, { message: `Not mocked: ${method} ${url}` });
};
