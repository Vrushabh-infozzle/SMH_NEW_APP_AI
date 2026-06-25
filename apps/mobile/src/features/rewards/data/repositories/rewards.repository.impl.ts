import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { RewardsRepository } from '../../domain/repositories/rewards.repository';
import type { CoinWallet } from '../../domain/entities/coin-wallet';
import type { CoinTransaction } from '../../domain/entities/coin-transaction';
import type { EarnRule } from '../../domain/entities/earn-rule';
import type { DayComplete } from '../../domain/entities/day-complete';
import { RewardsRemoteDataSource } from '../datasources/rewards.remote';
import {
  toCoinWallet,
  toCoinTransaction,
  toEarnRule,
  toDayComplete,
} from '../mappers/rewards.mapper';

export class RewardsRepositoryImpl implements RewardsRepository {
  constructor(private readonly remote: RewardsRemoteDataSource) {}

  async getWallet(): Promise<AppResult<CoinWallet>> {
    try {
      return ok(toCoinWallet(await this.remote.getWallet()));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getHistory(): Promise<AppResult<CoinTransaction[]>> {
    try {
      return ok((await this.remote.getHistory()).map(toCoinTransaction));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getEarnRules(): Promise<AppResult<EarnRule[]>> {
    try {
      return ok((await this.remote.getEarnRules()).map(toEarnRule));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getDayComplete(): Promise<AppResult<DayComplete>> {
    try {
      return ok(toDayComplete(await this.remote.getDayComplete()));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}
