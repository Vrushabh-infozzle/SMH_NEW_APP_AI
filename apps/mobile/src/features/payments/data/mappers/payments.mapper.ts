import type {
  ManagedSubscriptionDto,
  PaymentMethodDto,
} from '../dto/payments.dto';
import type { ManagedSubscription } from '../../domain/entities/managed-subscription';
import type { PaymentMethod } from '../../domain/entities/payment-method';
import type { CardInput } from '../../domain/entities/card-input';

export const toPaymentMethod = (d: PaymentMethodDto): PaymentMethod => ({
  id: d.id,
  brand: d.brand,
  last4: d.last4,
  expiry: d.expiry,
  isDefault: d.is_default,
});

export const toManagedSubscription = (
  d: ManagedSubscriptionDto,
): ManagedSubscription => ({
  plan: d.plan,
  renewsOn: d.renews_on,
  priceLabel: d.price_label,
  status: d.status,
  perks: [...d.perks],
  details: d.details.map((x) => ({ label: x.label, value: x.value })),
});

/** Domain card form → POST /payment-methods request body. */
export const toAddCardDto = (card: CardInput) => ({
  cardholder: card.cardholder,
  number: card.number,
  expiry: card.expiry,
  cvv: card.cvv,
});
