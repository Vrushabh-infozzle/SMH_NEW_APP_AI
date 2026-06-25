import type { EventsRepository } from '../repositories/events.repository';

export const getEvent = (repo: EventsRepository, id: string) => repo.getEvent(id);
