export interface PlanFeature {
  label: string;
  included: boolean;
}

export interface Plan {
  id: string;
  name: 'Free' | 'Infinity';
  priceLabel: string; // e.g. "£0" | "£9.99"
  period: string; // e.g. "/ month"
  features: PlanFeature[];
  highlighted: boolean;
}
