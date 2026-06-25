import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { CommerceRepository } from '../../domain/repositories/commerce.repository';
import type { CartItem } from '../../domain/entities/cart-item';
import type { Order } from '../../domain/entities/order';
import { CommerceRemoteDataSource } from '../datasources/commerce.remote';
import { toCartItem, toOrder } from '../mappers/commerce.mapper';

export class CommerceRepositoryImpl implements CommerceRepository {
  constructor(private readonly remote: CommerceRemoteDataSource) {}

  async getCart(): Promise<AppResult<CartItem[]>> {
    try {
      return ok((await this.remote.getCart()).map(toCartItem));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getOrders(): Promise<AppResult<Order[]>> {
    try {
      return ok((await this.remote.getOrders()).map(toOrder));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async placeOrder(items: CartItem[]): Promise<AppResult<Order>> {
    try {
      return ok(toOrder(await this.remote.placeOrder(items)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}
