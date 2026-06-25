import type { AppResult } from '@/core/errors/app-error';
import type { Event } from '../entities/event';
import type { Workshop } from '../entities/workshop';
import type { Booking } from '../entities/booking';

export interface EventsRepository {
  /** Marketplace list. `filter` narrows by event type (e.g. "Sound bath"). */
  listEvents(filter?: string): Promise<AppResult<Event[]>>;
  getEvent(id: string): Promise<AppResult<Event>>;
  book(eventId: string): Promise<AppResult<Booking>>;
  listWorkshops(): Promise<AppResult<Workshop[]>>;
}
