import type { AppResult } from '@/core/errors/app-error';
import type { CartItem } from '../entities/cart-item';
import type { Order } from '../entities/order';

export interface CommerceRepository {
  getCart(): Promise<AppResult<CartItem[]>>;
  getOrders(): Promise<AppResult<Order[]>>;
  placeOrder(items: CartItem[]): Promise<AppResult<Order>>;
}
