import { httpClient } from '@/core/http/client';
import {
  ManagedSubscriptionDtoSchema,
  PaymentMethodDtoSchema,
  PaymentMethodsDtoSchema,
  type ManagedSubscriptionDto,
  type PaymentMethodDto,
} from '../dto/payments.dto';
import { toAddCardDto } from '../mappers/payments.mapper';
import type { CardInput } from '../../domain/entities/card-input';

/** Talks to the REST API. In mock mode MSW intercepts these exact requests. */
export class PaymentsRemoteDataSource {
  async getManagedSubscription(): Promise<ManagedSubscriptionDto> {
    const res = await httpClient.get('/subscription/manage');
    return ManagedSubscriptionDtoSchema.parse(res.data);
  }

  async getPaymentMethods(): Promise<PaymentMethodDto[]> {
    const res = await httpClient.get('/payment-methods');
    return PaymentMethodsDtoSchema.parse(res.data).methods;
  }

  async addCard(card: CardInput): Promise<PaymentMethodDto> {
    const res = await httpClient.post('/payment-methods', toAddCardDto(card));
    return PaymentMethodDtoSchema.parse(res.data);
  }
}
