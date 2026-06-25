import { z } from 'zod';

/** Bare snake_case session — matches the mobile app's `SessionDtoSchema`. */
export const UserDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  avatar_url: z.string().optional(),
  membership: z.enum(['free', 'lite', 'core']).default('free'),
});

export const SessionDtoSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string().optional(),
  user: UserDtoSchema,
});

export const OkDtoSchema = z.object({ ok: z.boolean() });

export type UserDto = z.infer<typeof UserDtoSchema>;
export type SessionDto = z.infer<typeof SessionDtoSchema>;
export type OkDto = z.infer<typeof OkDtoSchema>;
