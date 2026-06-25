import { z } from 'zod';

export const CoinWalletDtoSchema = z.object({
  balance: z.number(),
  currency: z.enum(['MGC', 'Stars']),
  weekly_earned: z.number(),
});

export const CoinTransactionDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  detail: z.string(),
  when: z.string(),
  amount: z.number(),
  kind: z.enum(['earn', 'spend']),
  icon: z.string(),
});

export const CoinHistoryDtoSchema = z.object({
  transactions: z.array(CoinTransactionDtoSchema),
});

export const EarnRuleDtoSchema = z.object({
  icon: z.string(),
  title: z.string(),
  detail: z.string(),
  coins: z.number(),
});

export const EarnRulesDtoSchema = z.object({
  rules: z.array(EarnRuleDtoSchema),
});

export const DayCompleteDtoSchema = z.object({
  eyebrow: z.string(),
  title: z.string(),
  message: z.string(),
  coins_earned: z.number(),
});

export type CoinWalletDto = z.infer<typeof CoinWalletDtoSchema>;
export type CoinTransactionDto = z.infer<typeof CoinTransactionDtoSchema>;
export type CoinHistoryDto = z.infer<typeof CoinHistoryDtoSchema>;
export type EarnRuleDto = z.infer<typeof EarnRuleDtoSchema>;
export type EarnRulesDto = z.infer<typeof EarnRulesDtoSchema>;
export type DayCompleteDto = z.infer<typeof DayCompleteDtoSchema>;
