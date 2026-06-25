import { z } from 'zod';

export const WellnessItemDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  kicker: z.string(),
  duration: z.string(),
  image: z.string(),
  kind: z.enum(['exercise', 'yoga']),
  video_url: z.string().default(''),
});

export const WellnessListDtoSchema = z.object({
  items: z.array(WellnessItemDtoSchema),
});

export type WellnessItemDto = z.infer<typeof WellnessItemDtoSchema>;
export type WellnessListDto = z.infer<typeof WellnessListDtoSchema>;
