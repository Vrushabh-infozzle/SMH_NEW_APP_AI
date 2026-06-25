import type { HomeFeedDto } from '@/features/home/data/dto/home.dto';

const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/1000`;

export const homeFeedFixture: HomeFeedDto = {
  greeting_name: 'Jerry',
  stats: { member: 'Infinity Core', magic_score: 720, magic_coins: 1240 },
  featured: {
    id: 'freq-spa',
    kicker: "TODAY'S FREQUENCY",
    title: 'Frequency Spa',
    subtitle: 'A 30-minute sound bath to dissolve the day and return you to stillness.',
    duration: '30 min',
    live: true,
    image: img('starmagic-garden'),
  },
  continue: {
    id: 'pineal',
    title: 'Pineal Awakening',
    minutes_left: 14,
    progress: 0.62,
    image: img('starmagic-yoga'),
  },
  upcoming_live: [
    { id: 'freq-spa', title: 'Frequency Spa', kind: 'Live Meditation', when: 'Today · 4:30 PM', image: img('starmagic-mandala') },
    { id: 'fearless', title: 'Fearless Focus', kind: 'Workshop', when: 'Thu · 6:00 PM', image: img('starmagic-garden2') },
  ],
  recommended: [
    { id: 'abundance', kicker: 'MEDITATION', title: 'Abundance Activation', meta: '18 min', image: img('starmagic-garden') },
    { id: 'inner-peace', kicker: 'LIGHT LANGUAGE', title: 'Inner Peace', meta: '12 min', image: img('starmagic-mandala') },
    { id: 'cosmic-mother', kicker: 'YOGA', title: 'Cosmic Mother', meta: '25 min', image: img('starmagic-yoga') },
    { id: 'dna-breath', kicker: 'BREATHWORK', title: 'DNA Breathing', meta: '9 min', image: img('starmagic-forest') },
  ],
  active_challenge: {
    title: 'Healing Challenge',
    journey_label: '14-DAY JOURNEY',
    day_label: 'Day 3 of 14',
    progress: 0.21,
  },
};
