import type { PlansDto } from '@/features/subscription/data/dto/subscription.dto';

export const plansFixture: PlansDto = {
  plans: [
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
        { label: 'Live Workshops', included: true },
        { label: 'Breath Pacer presets', included: true },
        { label: 'AI Seer access', included: true },
        { label: 'Cancel anytime', included: true },
      ],
    },
  ],
};
