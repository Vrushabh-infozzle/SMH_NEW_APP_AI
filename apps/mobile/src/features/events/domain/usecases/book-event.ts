import type { EventsRepository } from '../repositories/events.repository';

export const bookEvent = (repo: EventsRepository, eventId: string) => repo.book(eventId);
