import { httpClient } from '@/core/http/client';
import {
  CoinWalletDtoSchema,
  CoinHistoryDtoSchema,
  EarnRulesDtoSchema,
  DayCompleteDtoSchema,
  type CoinWalletDto,
  type CoinTransactionDto,
  type EarnRuleDto,
  type DayCompleteDto,
} from '../dto/rewards.dto';

/** Talks to the REST API. In mock mode MSW intercepts these exact requests. */
export class RewardsRemoteDataSource {
  async getWallet(): Promise<CoinWalletDto> {
    const res = await httpClient.get('/coins/wallet');
    return CoinWalletDtoSchema.parse(res.data);
  }

  async getHistory(): Promise<CoinTransactionDto[]> {
    const res = await httpClient.get('/coins/history');
    return CoinHistoryDtoSchema.parse(res.data).transactions;
  }

  async getEarnRules(): Promise<EarnRuleDto[]> {
    const res = await httpClient.get('/coins/earn-rules');
    return EarnRulesDtoSchema.parse(res.data).rules;
  }

  async getDayComplete(): Promise<DayCompleteDto> {
    const res = await httpClient.get('/coins/day-complete');
    return DayCompleteDtoSchema.parse(res.data);
  }
}
