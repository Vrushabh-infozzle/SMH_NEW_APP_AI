import type { EventsRepository } from '../repositories/events.repository';

export const listWorkshops = (repo: EventsRepository) => repo.listWorkshops();
