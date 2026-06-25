import type { CartItem } from './cart-item';

export type OrderStatus = 'confirmed' | 'pending' | 'cancelled';

/** A placed order — the result of checking out a cart. */
export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  date: string; // ISO-8601
}
