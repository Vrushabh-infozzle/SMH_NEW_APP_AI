import { type Route, path } from './types';
import {
  profileFixture,
  applyProfilePatch,
  notificationsFixture,
} from '../fixtures/profile.fixtures';

export const profileRoutes: Route[] = [
  { method: 'GET', pattern: path('/me'), handle: () => ({ data: profileFixture }) },

  // Edit profile — applies the patch to the in-memory profile, returns the updated DTO.
  {
    method: 'PUT',
    pattern: path('/me'),
    handle: (ctx) => {
      const body = (ctx.body ?? {}) as { name?: string; email?: string };
      return { data: applyProfilePatch({ name: body.name, email: body.email }) };
    },
  },

  // Change password — 204 No Content on success.
  {
    method: 'POST',
    pattern: path('/me/change-password'),
    handle: () => ({ status: 204, data: null }),
  },

  // Delete account — 204 No Content on success.
  { method: 'DELETE', pattern: path('/me'), handle: () => ({ status: 204, data: null }) },

  {
    method: 'GET',
    pattern: path('/notifications'),
    handle: () => ({ data: { notifications: notificationsFixture } }),
  },
];
