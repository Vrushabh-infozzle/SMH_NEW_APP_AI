import type { CartItemDto, OrderDto } from '../dto/commerce.dto';
import type { CartItem } from '../../domain/entities/cart-item';
import type { Order } from '../../domain/entities/order';

export const toCartItem = (d: CartItemDto): CartItem => ({
  id: d.id,
  title: d.title,
  subtitle: d.subtitle,
  price: d.price,
  qty: d.qty,
  image: d.image,
});

export const toOrder = (d: OrderDto): Order => ({
  id: d.id,
  items: d.items.map(toCartItem),
  total: d.total,
  status: d.status,
  date: d.date,
});

/** Domain cart items → POST /orders request body. */
export const toPlaceOrderDto = (items: CartItem[]) => ({
  items: items.map((i) => ({ id: i.id, qty: i.qty })),
});
