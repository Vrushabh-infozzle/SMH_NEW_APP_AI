export type SubscriptionStatus = 'active' | 'past_due' | 'cancelled';

/** Detail row shown on the manage-subscription card (key → value). */
export interface SubscriptionDetail {
  label: string;
  value: string;
}

/** The member's current subscription as surfaced on the manage screen. */
export interface ManagedSubscription {
  plan: string; // e.g. "Infinity Lite"
  renewsOn: string; // human label, e.g. "Feb 20, 2026"
  priceLabel: string; // e.g. "£9.99 / month"
  status: SubscriptionStatus;
  perks: string[]; // headline perks shown on the gradient card
  details: SubscriptionDetail[]; // Plan / Payment / Started / Renews rows
}
