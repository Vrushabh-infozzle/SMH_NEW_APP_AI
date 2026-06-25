import { z } from 'zod';

export const TrackDtoSchema = z.object({
  id: z.string(),
  kicker: z.string(),
  title: z.string(),
  subtitle: z.string(),
  artwork: z.string(),
  audio_url: z.string(),
  duration_sec: z.number(),
});

export type TrackDto = z.infer<typeof TrackDtoSchema>;

/** Response of POST /content/:id/complete — the completion reward (F3.6). */
export const SessionCompleteDtoSchema = z.object({
  session_id: z.string(),
  coins_earned: z.number(),
  balance: z.number(),
  eyebrow: z.string(),
  title: z.string(),
  message: z.string(),
});

export type SessionCompleteDto = z.infer<typeof SessionCompleteDtoSchema>;
