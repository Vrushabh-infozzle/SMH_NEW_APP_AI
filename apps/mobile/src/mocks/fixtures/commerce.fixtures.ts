import type { CartDto, OrdersDto } from '@/features/commerce/data/dto/commerce.dto';

export const cartFixture: CartDto = {
  items: [
    {
      id: 'evt_frequency_spa',
      title: 'Frequency Spa',
      subtitle: 'Live Meditation · Miami, FL',
      price: 150,
      qty: 1,
      image: 'https://picsum.photos/seed/frequency-spa/240/240',
    },
    {
      id: 'evt_sound_bath',
      title: 'Cosmic Sound Bath',
      subtitle: 'Live Workshop · Los Angeles, CA',
      price: 95,
      qty: 2,
      image: 'https://picsum.photos/seed/sound-bath/240/240',
    },
  ],
};

export const ordersFixture: OrdersDto = {
  orders: [
    {
      id: 'ord_10428',
      total: 154.5,
      status: 'confirmed',
      date: '2025-07-24T18:30:00.000Z',
      items: [
        {
          id: 'evt_frequency_spa',
          title: 'Frequency Spa',
          subtitle: 'Live Meditation · Miami, FL',
          price: 150,
          qty: 1,
          image: 'https://picsum.photos/seed/frequency-spa/240/240',
        },
      ],
    },
    {
      id: 'ord_10391',
      total: 99.5,
      status: 'confirmed',
      date: '2025-06-11T19:00:00.000Z',
      items: [
        {
          id: 'evt_full_moon',
          title: 'Full Moon Ceremony',
          subtitle: 'Live Workshop · Sedona, AZ',
          price: 95,
          qty: 1,
          image: 'https://picsum.photos/seed/full-moon/240/240',
        },
      ],
    },
    {
      id: 'ord_10355',
      total: 49.5,
      status: 'pending',
      date: '2025-05-02T17:00:00.000Z',
      items: [
        {
          id: 'evt_breath_lab',
          title: 'Breathwork Lab',
          subtitle: 'Live Session · Online',
          price: 45,
          qty: 1,
          image: 'https://picsum.photos/seed/breath-lab/240/240',
        },
      ],
    },
  ],
};

/** Service fee added at checkout (matches the design's flat fee). */
export const SERVICE_FEE = 4.5;
