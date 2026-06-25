import type { AppResult } from '@/core/errors/app-error';
import type { ManagedSubscription } from '../entities/managed-subscription';
import type { PaymentMethod } from '../entities/payment-method';
import type { CardInput } from '../entities/card-input';

export interface PaymentsRepository {
  getManagedSubscription(): Promise<AppResult<ManagedSubscription>>;
  getPaymentMethods(): Promise<AppResult<PaymentMethod[]>>;
  addCard(card: CardInput): Promise<AppResult<PaymentMethod>>;
}
