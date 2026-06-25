import type {
  ManagedSubscriptionDto,
  PaymentMethodsDto,
} from '@/features/payments/data/dto/payments.dto';

export const managedSubscriptionFixture: ManagedSubscriptionDto = {
  plan: 'Infinity Lite',
  renews_on: 'Feb 20, 2026',
  price_label: '£9.99 / month',
  status: 'active',
  perks: [
    'Full meditation & sound library',
    'Live workshops & calls',
    'Your personal AI guide',
  ],
  details: [
    { label: 'Plan', value: 'Infinity Lite' },
    { label: 'Payment', value: '£9.99 / month' },
    { label: 'Started', value: 'Jan 20, 2026' },
    { label: 'Renews', value: 'Feb 20, 2026' },
  ],
};

export const paymentMethodsFixture: PaymentMethodsDto = {
  methods: [
    { id: 'pm_visa', brand: 'visa', last4: '4242', expiry: '09/28', is_default: true },
    { id: 'pm_mc', brand: 'mastercard', last4: '8210', expiry: '03/27', is_default: false },
  ],
};
