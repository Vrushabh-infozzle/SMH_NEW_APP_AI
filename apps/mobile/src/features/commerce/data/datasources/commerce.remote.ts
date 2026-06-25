import { httpClient } from '@/core/http/client';
import {
  CartDtoSchema,
  OrderDtoSchema,
  OrdersDtoSchema,
  type CartItemDto,
  type OrderDto,
} from '../dto/commerce.dto';
import { toPlaceOrderDto } from '../mappers/commerce.mapper';
import type { CartItem } from '../../domain/entities/cart-item';

/** Talks to the REST API. In mock mode MSW intercepts these exact requests. */
export class CommerceRemoteDataSource {
  async getCart(): Promise<CartItemDto[]> {
    const res = await httpClient.get('/cart');
    return CartDtoSchema.parse(res.data).items;
  }

  async getOrders(): Promise<OrderDto[]> {
    const res = await httpClient.get('/orders');
    return OrdersDtoSchema.parse(res.data).orders;
  }

  async placeOrder(items: CartItem[]): Promise<OrderDto> {
    const res = await httpClient.post('/orders', toPlaceOrderDto(items));
    return OrderDtoSchema.parse(res.data);
  }
}
