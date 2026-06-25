import { httpClient } from '@/core/http/client';
import { PlansDtoSchema, type PlanDto } from '../dto/subscription.dto';

export class SubscriptionRemoteDataSource {
  async getPlans(): Promise<PlanDto[]> {
    const res = await httpClient.get('/plans');
    return PlansDtoSchema.parse(res.data).plans;
  }
}
