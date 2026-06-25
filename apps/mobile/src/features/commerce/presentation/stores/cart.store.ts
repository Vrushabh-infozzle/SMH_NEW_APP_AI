import { create } from 'zustand';
import type { CartItem } from '../../domain/entities/cart-item';

interface CartState {
  items: CartItem[];
  /** Add a line item; if it already exists, increment by its qty (default 1). */
  add: (item: CartItem) => void;
  /** Remove a line item entirely. */
  remove: (id: string) => void;
  /** Set an exact quantity; qty <= 0 removes the line. */
  setQty: (id: string, qty: number) => void;
  /** Replace the whole cart (used to hydrate from the server). */
  setItems: (items: CartItem[]) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  items: [],
  add: (item) =>
    set((state) => {
      const existing = state.items.find((i) => i.id === item.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.id === item.id ? { ...i, qty: i.qty + (item.qty || 1) } : i,
          ),
        };
      }
      return { items: [...state.items, { ...item, qty: item.qty || 1 }] };
    }),
  remove: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
  setQty: (id, qty) =>
    set((state) => ({
      items:
        qty <= 0
          ? state.items.filter((i) => i.id !== id)
          : state.items.map((i) => (i.id === id ? { ...i, qty } : i)),
    })),
  setItems: (items) => set({ items }),
  clear: () => set({ items: [] }),
}));

/** Subtotal selector — sum of price × qty across all line items. */
export const selectCartSubtotal = (state: CartState): number =>
  state.items.reduce((sum, i) => sum + i.price * i.qty, 0);

/** Total item count selector. */
export const selectCartCount = (state: CartState): number =>
  state.items.reduce((sum, i) => sum + i.qty, 0);
