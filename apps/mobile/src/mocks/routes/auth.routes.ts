import { type Route, path } from './types';
import { sessionFixture } from '../fixtures/auth.fixtures';

export const authRoutes: Route[] = [
  { method: 'POST', pattern: path('/auth/login'), handle: () => ({ data: sessionFixture }) },
  { method: 'POST', pattern: path('/auth/register'), handle: () => ({ data: sessionFixture }) },
  { method: 'POST', pattern: path('/auth/forgot-password'), handle: () => ({ data: { ok: true } }) },
  { method: 'POST', pattern: path('/auth/verify-otp'), handle: () => ({ data: { ok: true } }) },
  { method: 'POST', pattern: path('/auth/resend-otp'), handle: () => ({ data: { ok: true } }) },
];
