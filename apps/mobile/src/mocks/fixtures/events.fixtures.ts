import type {
  EventDto,
  WorkshopDto,
  BookingDto,
} from '@/features/events/data/dto/events.dto';

const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/1000`;
const avatar = (n: number) => `https://i.pravatar.cc/200?img=${n}`;

export const eventsFixture: EventDto[] = [
  {
    id: 'freq-spa',
    title: 'Frequency Spa',
    host: { name: 'Jerry Sargeant', avatar: avatar(15), role: 'Founder · Star Magic Healing' },
    date: 'Jul 24, 2025',
    time: '6:30 PM',
    price: 150,
    image: img('smh-event-frequency'),
    location: '5215 NW 3rd Street, Miami, FL',
    about:
      'An evening of live sound healing and collective meditation. Bring a mat; we provide the frequencies. Arrive 15 minutes early to settle in.',
    spots_left: '24 spots left',
    type: 'Sound bath',
    agenda: [
      { title: 'Grounding & intention', duration: '5 min' },
      { title: 'Breath entrainment', duration: '8 min' },
      { title: 'Theta sound descent', duration: '12 min' },
      { title: 'Integration & return', duration: '5 min' },
    ],
  },
  {
    id: 'zen-harmony',
    title: 'Zen Harmony Wellness',
    host: { name: 'Maya Lindqvist', avatar: avatar(45), role: 'Sound therapist' },
    date: 'Aug 02, 2025',
    time: '11:00 AM',
    price: 120,
    image: img('smh-event-zen'),
    location: 'Wynwood Arts District, Miami',
    about:
      'A late-morning reset blending breathwork, gentle movement and a closing gong bath to dissolve tension and restore your nervous system.',
    spots_left: '12 spots left',
    type: 'Wellness',
    agenda: [
      { title: 'Arrival & centering', duration: '6 min' },
      { title: 'Mindful movement', duration: '15 min' },
      { title: 'Gong bath', duration: '20 min' },
    ],
  },
  {
    id: 'tranquil-touch',
    title: 'Tranquil Touch Massage',
    host: { name: 'Dario Bennett', avatar: avatar(12), role: 'Bodywork practitioner' },
    date: 'Aug 09, 2025',
    time: '2:00 PM',
    price: 95,
    image: img('smh-event-massage'),
    location: '66 SE 1st Ave, Fort Lauderdale',
    about:
      'A small-group guided relaxation and partnered bodywork workshop. Learn simple techniques to release everyday stress and leave deeply rested.',
    spots_left: '8 spots left',
    type: 'Massage',
    agenda: [
      { title: 'Warm-up & breath', duration: '8 min' },
      { title: 'Guided bodywork', duration: '30 min' },
      { title: 'Rest & integration', duration: '10 min' },
    ],
  },
];

export const workshopsFixture: WorkshopDto[] = [
  {
    id: 'theta-descent',
    title: 'Frequency Spa',
    subtitle: '30 Min Live Meditation',
    date: 'Jul 24, 2025 · 4:30 PM',
    image: img('smh-workshop-frequency'),
    included: true,
    subscription: false,
    share_url: 'https://starmagic.app/live/theta-descent',
  },
  {
    id: 'light-language',
    title: 'Light Language Transmission',
    subtitle: '45 Min Live Session',
    date: 'Aug 15, 2025 · 11:00 AM',
    image: img('smh-workshop-light'),
    included: false,
    subscription: true,
    share_url: 'https://starmagic.app/live/light-language',
  },
  {
    id: 'fearless-focus',
    title: 'Fearless Focus — Optimize Your Life',
    subtitle: '30 Min Live Meditation',
    date: 'Aug 28, 2025 · 6:00 PM',
    image: img('smh-workshop-focus'),
    included: true,
    subscription: false,
    share_url: 'https://starmagic.app/live/fearless-focus',
  },
];

let bookingSeq = 0;

/** Builds a booking acknowledgement for a reserved event, computing fees + total. */
export function bookingFixture(event: EventDto): BookingDto {
  bookingSeq += 1;
  const fees = [
    { label: 'Service fee', amount: 6 },
    { label: 'Platform fee', amount: 3.5 },
    { label: 'Security deposit', amount: 20 },
  ];
  const total = event.price + fees.reduce((a, f) => a + f.amount, 0);
  return {
    id: `bk-${bookingSeq}`,
    event_id: event.id,
    event_title: event.title,
    date: `${event.date} · ${event.time}`,
    image: event.image,
    ticket_price: event.price,
    fees,
    total,
    status: 'confirmed',
  };
}
