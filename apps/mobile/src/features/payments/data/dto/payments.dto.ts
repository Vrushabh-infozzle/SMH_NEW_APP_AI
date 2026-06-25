import { z } from 'zod';

export const PaymentMethodDtoSchema = z.object({
  id: z.string(),
  brand: z.enum(['visa', 'mastercard', 'amex', 'discover']),
  last4: z.string(),
  expiry: z.string(),
  is_default: z.boolean(),
});

export const PaymentMethodsDtoSchema = z.object({
  methods: z.array(PaymentMethodDtoSchema),
});

export const SubscriptionDetailDtoSchema = z.object({
  label: z.string(),
  value: z.string(),
});

export const ManagedSubscriptionDtoSchema = z.object({
  plan: z.string(),
  renews_on: z.string(),
  price_label: z.string(),
  status: z.enum(['active', 'past_due', 'cancelled']),
  perks: z.array(z.string()),
  details: z.array(SubscriptionDetailDtoSchema),
});

/** POST /payment-methods request body. */
export const AddCardDtoSchema = z.object({
  cardholder: z.string(),
  number: z.string(),
  expiry: z.string(),
  cvv: z.string(),
});

export type PaymentMethodDto = z.infer<typeof PaymentMethodDtoSchema>;
export type PaymentMethodsDto = z.infer<typeof PaymentMethodsDtoSchema>;
export type SubscriptionDetailDto = z.infer<typeof SubscriptionDetailDtoSchema>;
export type ManagedSubscriptionDto = z.infer<typeof ManagedSubscriptionDtoSchema>;
export type AddCardDto = z.infer<typeof AddCardDtoSchema>;
