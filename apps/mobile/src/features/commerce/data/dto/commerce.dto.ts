import { z } from 'zod';

export const CartItemDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  subtitle: z.string(),
  price: z.number(),
  qty: z.number(),
  image: z.string(),
});

export const CartDtoSchema = z.object({
  items: z.array(CartItemDtoSchema),
});

export const OrderDtoSchema = z.object({
  id: z.string(),
  items: z.array(CartItemDtoSchema),
  total: z.number(),
  status: z.enum(['confirmed', 'pending', 'cancelled']),
  date: z.string(),
});

export const OrdersDtoSchema = z.object({
  orders: z.array(OrderDtoSchema),
});

/** POST /orders request body. */
export const PlaceOrderDtoSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      qty: z.number(),
    }),
  ),
});

export type CartItemDto = z.infer<typeof CartItemDtoSchema>;
export type CartDto = z.infer<typeof CartDtoSchema>;
export type OrderDto = z.infer<typeof OrderDtoSchema>;
export type OrdersDto = z.infer<typeof OrdersDtoSchema>;
export type PlaceOrderDto = z.infer<typeof PlaceOrderDtoSchema>;
