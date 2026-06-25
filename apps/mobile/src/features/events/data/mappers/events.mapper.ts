import type {
  EventHostDto,
  AgendaItemDto,
  EventDto,
  WorkshopDto,
  BookingFeeDto,
  BookingDto,
} from '../dto/events.dto';
import type { EventHost, AgendaItem, Event } from '../../domain/entities/event';
import type { Workshop } from '../../domain/entities/workshop';
import type { BookingFee, Booking } from '../../domain/entities/booking';

const toEventHost = (d: EventHostDto): EventHost => ({
  name: d.name,
  avatar: d.avatar,
  role: d.role,
});

const toAgendaItem = (d: AgendaItemDto): AgendaItem => ({
  title: d.title,
  duration: d.duration,
});

export const toEvent = (d: EventDto): Event => ({
  id: d.id,
  title: d.title,
  host: toEventHost(d.host),
  date: d.date,
  time: d.time,
  price: d.price,
  image: d.image,
  location: d.location,
  about: d.about,
  spotsLeft: d.spots_left,
  type: d.type,
  agenda: d.agenda.map(toAgendaItem),
});

export const toWorkshop = (d: WorkshopDto): Workshop => ({
  id: d.id,
  title: d.title,
  subtitle: d.subtitle,
  date: d.date,
  image: d.image,
  included: d.included,
  subscription: d.subscription,
  shareUrl: d.share_url,
});

const toBookingFee = (d: BookingFeeDto): BookingFee => ({
  label: d.label,
  amount: d.amount,
});

export const toBooking = (d: BookingDto): Booking => ({
  id: d.id,
  eventId: d.event_id,
  eventTitle: d.event_title,
  date: d.date,
  image: d.image,
  ticketPrice: d.ticket_price,
  fees: d.fees.map(toBookingFee),
  total: d.total,
  status: d.status,
});
