/** A purchasable item (event ticket, session, etc.) shown in the cart. */
export interface Product {
  id: string;
  title: string;
  subtitle: string; // e.g. "Live Meditation · Miami, FL"
  price: number; // unit price (currency-agnostic, formatted at the edge)
  image: string;
}
