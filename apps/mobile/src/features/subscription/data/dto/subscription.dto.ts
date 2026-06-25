import { z } from 'zod';

export const PlanFeatureDtoSchema = z.object({
  label: z.string(),
  included: z.boolean(),
});

export const PlanDtoSchema = z.object({
  id: z.string(),
  name: z.enum(['Free', 'Infinity']),
  price_label: z.string(),
  period: z.string(),
  features: z.array(PlanFeatureDtoSchema),
  highlighted: z.boolean(),
});

export const PlansDtoSchema = z.object({
  plans: z.array(PlanDtoSchema),
});

export type PlanFeatureDto = z.infer<typeof PlanFeatureDtoSchema>;
export type PlanDto = z.infer<typeof PlanDtoSchema>;
export type PlansDto = z.infer<typeof PlansDtoSchema>;
