import { type Route, path } from './types';
import { onboardingConfigFixture, guidesFixture } from '../fixtures/onboarding.fixtures';

export const onboardingRoutes: Route[] = [
  { method: 'GET', pattern: path('/onboarding/config'), handle: () => ({ data: onboardingConfigFixture }) },
  { method: 'GET', pattern: path('/guides'), handle: () => ({ data: guidesFixture }) },
  { method: 'POST', pattern: path('/onboarding'), handle: () => ({ data: { ok: true } }) },
];
