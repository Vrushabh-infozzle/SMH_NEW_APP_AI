import type {
  CoinWalletDto,
  CoinTransactionDto,
  EarnRuleDto,
  DayCompleteDto,
} from '../dto/rewards.dto';
import type { CoinWallet } from '../../domain/entities/coin-wallet';
import type { CoinTransaction } from '../../domain/entities/coin-transaction';
import type { EarnRule } from '../../domain/entities/earn-rule';
import type { DayComplete } from '../../domain/entities/day-complete';

export const toCoinWallet = (d: CoinWalletDto): CoinWallet => ({
  balance: d.balance,
  currency: d.currency,
  weeklyEarned: d.weekly_earned,
});

export const toCoinTransaction = (d: CoinTransactionDto): CoinTransaction => ({
  id: d.id,
  title: d.title,
  detail: d.detail,
  when: d.when,
  amount: d.amount,
  kind: d.kind,
  icon: d.icon,
});

export const toEarnRule = (d: EarnRuleDto): EarnRule => ({
  icon: d.icon,
  title: d.title,
  detail: d.detail,
  coins: d.coins,
});

export const toDayComplete = (d: DayCompleteDto): DayComplete => ({
  eyebrow: d.eyebrow,
  title: d.title,
  message: d.message,
  coinsEarned: d.coins_earned,
});
