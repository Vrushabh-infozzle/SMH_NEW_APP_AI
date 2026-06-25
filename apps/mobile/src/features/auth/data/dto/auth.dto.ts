import { z } from 'zod';

export const UserDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  avatar_url: z.string().optional(),
  membership: z.enum(['free', 'infinity']).default('free'),
});

export const SessionDtoSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string().optional(),
  user: UserDtoSchema,
});

export const LoginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const OkDtoSchema = z.object({
  ok: z.boolean(),
});

export type UserDto = z.infer<typeof UserDtoSchema>;
export type SessionDto = z.infer<typeof SessionDtoSchema>;
export type OkDto = z.infer<typeof OkDtoSchema>;
