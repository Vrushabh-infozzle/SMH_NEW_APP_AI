import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { PaymentsRepository } from '../../domain/repositories/payments.repository';
import type { ManagedSubscription } from '../../domain/entities/managed-subscription';
import type { PaymentMethod } from '../../domain/entities/payment-method';
import type { CardInput } from '../../domain/entities/card-input';
import { PaymentsRemoteDataSource } from '../datasources/payments.remote';
import { toManagedSubscription, toPaymentMethod } from '../mappers/payments.mapper';

export class PaymentsRepositoryImpl implements PaymentsRepository {
  constructor(private readonly remote: PaymentsRemoteDataSource) {}

  async getManagedSubscription(): Promise<AppResult<ManagedSubscription>> {
    try {
      return ok(toManagedSubscription(await this.remote.getManagedSubscription()));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getPaymentMethods(): Promise<AppResult<PaymentMethod[]>> {
    try {
      return ok((await this.remote.getPaymentMethods()).map(toPaymentMethod));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async addCard(card: CardInput): Promise<AppResult<PaymentMethod>> {
    try {
      return ok(toPaymentMethod(await this.remote.addCard(card)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}
