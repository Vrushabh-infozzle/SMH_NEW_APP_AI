import { z } from 'zod';

export const FaqItemDtoSchema = z.object({
  category: z.string(),
  q: z.string(),
  a: z.string(),
});

export const FaqDtoSchema = z.object({
  items: z.array(FaqItemDtoSchema),
});

export const LegalSectionDtoSchema = z.object({
  heading: z.string(),
  body: z.string(),
});

export const LegalDocDtoSchema = z.object({
  title: z.string(),
  updated: z.string(),
  sections: z.array(LegalSectionDtoSchema),
});

export type FaqDto = z.infer<typeof FaqDtoSchema>;
export type FaqItemDto = z.infer<typeof FaqItemDtoSchema>;
export type LegalDocDto = z.infer<typeof LegalDocDtoSchema>;
