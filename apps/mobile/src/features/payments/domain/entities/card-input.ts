/** New-card form payload submitted from the add-card screen. */
export interface CardInput {
  cardholder: string;
  number: string; // raw or spaced digits; normalized at the edge
  expiry: string; // "MM/YY"
  cvv: string;
}
