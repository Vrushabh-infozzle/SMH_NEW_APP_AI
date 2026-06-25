import type { CommerceRepository } from '../repositories/commerce.repository';
import type { CartItem } from '../entities/cart-item';

export const placeOrder = (repo: CommerceRepository, items: CartItem[]) =>
  repo.placeOrder(items);
