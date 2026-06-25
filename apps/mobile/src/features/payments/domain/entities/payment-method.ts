export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'discover';

/** A saved payment card on the member's account. */
export interface PaymentMethod {
  id: string;
  brand: CardBrand;
  last4: string;
  expiry: string; // e.g. "09/28"
  isDefault: boolean;
}
