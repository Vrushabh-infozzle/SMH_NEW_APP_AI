import type { AppResult } from '@/core/errors/app-error';
import type { CoinWallet } from '../entities/coin-wallet';
import type { CoinTransaction } from '../entities/coin-transaction';
import type { EarnRule } from '../entities/earn-rule';
import type { DayComplete } from '../entities/day-complete';

export interface RewardsRepository {
  getWallet(): Promise<AppResult<CoinWallet>>;
  getHistory(): Promise<AppResult<CoinTransaction[]>>;
  getEarnRules(): Promise<AppResult<EarnRule[]>>;
  getDayComplete(): Promise<AppResult<DayComplete>>;
}
