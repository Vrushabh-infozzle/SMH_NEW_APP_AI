import type { FaqDto, LegalDocDto } from '@/features/support/data/dto/support.dto';

export const faqFixture: FaqDto = {
  items: [
    {
      category: 'Membership & Billing',
      q: 'How do I change my plan?',
      a: 'Open Profile → Manage subscription to upgrade, downgrade or change billing. Changes take effect on your next renewal date.',
    },
    {
      category: 'App Access',
      q: 'Can I use the app offline?',
      a: 'Yes — download any meditation or session from its detail screen and it will play without a connection.',
    },
    {
      category: 'Meditation & Content',
      q: 'How is content recommended?',
      a: 'Your onboarding answers power personalized recommendations on your home feed, refined as you practice.',
    },
    {
      category: 'Events',
      q: 'What is your refund policy?',
      a: 'Event bookings can be cancelled up to 48 hours before the start for a full refund to your original method.',
    },
    {
      category: 'Account & Privacy',
      q: 'How is my data protected?',
      a: 'Your data is encrypted in transit and at rest. We never sell personal information. See our Privacy Policy for details.',
    },
  ],
};

export const termsFixture: LegalDocDto = {
  title: 'Terms & Conditions',
  updated: 'Last updated · June 2025',
  sections: [
    {
      heading: 'Acceptance',
      body: 'Welcome to Star Magic. By using this app you agree to practice with care and to honour the wellbeing of yourself and our community.',
    },
    {
      heading: 'Wellbeing',
      body: 'The content provided is for personal growth and relaxation and is not a substitute for professional medical or psychological advice.',
    },
    {
      heading: 'Your licence',
      body: 'Your membership grants a personal, non-transferable licence to access our library. Sharing account credentials is not permitted.',
    },
    {
      heading: 'Changes',
      body: 'We may update these terms as the app evolves. Continued use after changes constitutes acceptance of the revised terms.',
    },
  ],
};

export const privacyFixture: LegalDocDto = {
  title: 'Privacy Policy',
  updated: 'Last updated · June 2025',
  sections: [
    {
      heading: 'Acceptance',
      body: 'Welcome to Star Magic. By using this app you agree to practice with care and to honour the wellbeing of yourself and our community.',
    },
    {
      heading: 'Wellbeing',
      body: 'The content provided is for personal growth and relaxation and is not a substitute for professional medical or psychological advice.',
    },
    {
      heading: 'Your licence',
      body: 'Your membership grants a personal, non-transferable licence to access our library. Sharing account credentials is not permitted.',
    },
    {
      heading: 'Changes',
      body: 'We may update this policy as the app evolves. Continued use after changes constitutes acceptance of the revised policy.',
    },
  ],
};
