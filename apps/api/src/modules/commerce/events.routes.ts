import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { prisma } from '../../lib/prisma';
import { cmsEvents, cmsFindEvent, cmsWorkshops, toEventDto, toWorkshopDto, eventId } from '../../lib/cms';

const BOOKING_FEES = [
  { label: 'Service fee', amount: 6 },
  { label: 'Platform fee', amount: 3.5 },
  { label: 'Security deposit', amount: 20 },
];

export async function eventsRoutes(app: FastifyInstance) {
  app.get('/events', { preHandler: requireAuth }, async (req) => {
    const { type } = req.query as { type?: string };
    let events = await cmsEvents();
    if (type && type !== 'All') events = events.filter((e) => e.type === type);
    return { events: events.map(toEventDto) };
  });

  app.get('/events/:id', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const e = await cmsFindEvent(id);
    if (!e) return reply.status(404).send({ message: 'Event not found' });
    return toEventDto(e);
  });

  // Book an event → persist the Booking in Postgres (per-user); event looked up from the CMS.
  app.post('/events/:id/book', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const e = await cmsFindEvent(id);
    if (!e) return reply.status(404).send({ message: 'Event not found' });
    const ticketPrice = e.price ?? 0;
    const total = ticketPrice + BOOKING_FEES.reduce((a, f) => a + f.amount, 0);
    const booking = await prisma.booking.create({
      data: {
        userId: req.authUser!.id,
        eventId: eventId(e),
        eventTitle: e.title,
        date: `${e.date ?? ''} · ${e.time ?? ''}`,
        image: e.imageUrl ?? '',
        ticketPrice,
        fees: BOOKING_FEES,
        total,
        status: 'confirmed',
      },
    });
    return reply.status(201).send({
      id: booking.id,
      event_id: booking.eventId,
      event_title: booking.eventTitle,
      date: booking.date,
      image: booking.image,
      ticket_price: booking.ticketPrice,
      fees: BOOKING_FEES,
      total: booking.total,
      status: booking.status,
    });
  });

  app.get('/workshops', { preHandler: requireAuth }, async () => {
    const workshops = await cmsWorkshops();
    return { workshops: workshops.map(toWorkshopDto) };
  });
}
