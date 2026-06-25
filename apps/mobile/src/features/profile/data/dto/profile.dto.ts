import { z } from 'zod';

export const ProfileStatsDtoSchema = z.object({
  streak: z.number(),
  sessions: z.number(),
  minutes: z.number(),
  coins: z.number(),
});

export const ProfileDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  avatar: z.string(),
  membership: z.string(),
  stats: ProfileStatsDtoSchema,
});

export const NotificationDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  time: z.string(),
  icon: z.string(),
  read: z.boolean(),
});

export const NotificationsDtoSchema = z.object({
  notifications: z.array(NotificationDtoSchema),
});

export type ProfileDto = z.infer<typeof ProfileDtoSchema>;
export type NotificationDto = z.infer<typeof NotificationDtoSchema>;
export type NotificationsDto = z.infer<typeof NotificationsDtoSchema>;
