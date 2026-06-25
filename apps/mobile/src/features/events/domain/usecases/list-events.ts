import type { EventsRepository } from '../repositories/events.repository';

export const listEvents = (repo: EventsRepository, filter?: string) => repo.listEvents(filter);
