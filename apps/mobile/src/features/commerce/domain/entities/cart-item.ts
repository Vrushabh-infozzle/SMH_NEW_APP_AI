/** A line item in the cart: a product plus a chosen quantity. */
export interface CartItem {
  id: string;
  title: string;
  subtitle: string; // e.g. "Live Meditation · Miami, FL"
  price: number; // unit price
  qty: number;
  image: string;
}
