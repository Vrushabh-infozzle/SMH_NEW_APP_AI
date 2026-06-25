import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { prisma } from '../../lib/prisma';

// Static plan catalogue + managed-subscription view (a real backend sources these from the PSP).
const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price_label: '£0',
    period: '/ month',
    highlighted: false,
    features: [
      { label: '5 Meditations', included: true },
      { label: 'Breath Pacer presets', included: true },
      { label: 'Full Infinity Library', included: false },
      { label: 'Mystery School Teachings', included: false },
      { label: 'Live Workshops', included: false },
      { label: 'AI Seer access', included: false },
    ],
  },
  {
    id: 'infinity',
    name: 'Infinity',
    price_label: '£9.99',
    period: '/ month',
    highlighted: true,
    features: [
      { label: 'Full Infinity Library', included: true },
      { label: 'Mystery School Teachings', included: true },
      { label: 'Live Workshops & calls', included: true },
      { label: 'AI Seer access', included: true },
      { label: 'Offline downloads', included: true },
      { label: 'Cancel anytime', included: true },
    ],
  },
];

const MANAGED = {
  plan: 'Infinity Lite',
  renews_on: 'Feb 20, 2026',
  price_label: '£9.99 / month',
  status: 'active',
  perks: ['Full meditation & sound library', 'Live workshops & calls', 'Your personal AI guide'],
  details: [
    { label: 'Plan', value: 'Infinity Lite' },
    { label: 'Payment', value: '£9.99 / month' },
    { label: 'Started', value: 'Jan 20, 2026' },
    { label: 'Renews', value: 'Feb 20, 2026' },
  ],
};

function brandFromNumber(n: string): string {
  const d = n.replace(/\s/g, '');
  if (d.startsWith('4')) return 'visa';
  if (/^(34|37)/.test(d)) return 'amex';
  if (/^(5|2)/.test(d)) return 'mastercard';
  if (d.startsWith('6')) return 'discover';
  return 'visa';
}

export async function paymentsRoutes(app: FastifyInstance) {
  app.get('/subscription/manage', { preHandler: requireAuth }, async () => MANAGED);

  app.get('/plans', { preHandler: requireAuth }, async () => ({ plans: PLANS }));

  app.get('/payment-methods', { preHandler: requireAuth }, async (req) => {
    const methods = await prisma.paymentMethod.findMany({
      where: { userId: req.authUser!.id },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
    });
    return {
      methods: methods.map((m) => ({
        id: m.id,
        brand: m.brand,
        last4: m.last4,
        expiry: m.expiry,
        is_default: m.isDefault,
      })),
    };
  });

  app.post('/payment-methods', { preHandler: requireAuth }, async (req) => {
    const userId = req.authUser!.id;
    const b = (req.body ?? {}) as { cardholder?: string; number?: string; expiry?: string; cvv?: string };
    const digits = (b.number ?? '').replace(/\s/g, '');
    // New card becomes the default; demote the others. (Raw PAN/CVV are NOT persisted.)
    await prisma.paymentMethod.updateMany({ where: { userId }, data: { isDefault: false } });
    const m = await prisma.paymentMethod.create({
      data: {
        userId,
        brand: brandFromNumber(digits),
        last4: digits.slice(-4) || '0000',
        expiry: b.expiry ?? '',
        isDefault: true,
      },
    });
    return { id: m.id, brand: m.brand, last4: m.last4, expiry: m.expiry, is_default: m.isDefault };
  });
}
