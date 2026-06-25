import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { EventsRepository } from '../../domain/repositories/events.repository';
import type { Event } from '../../domain/entities/event';
import type { Workshop } from '../../domain/entities/workshop';
import type { Booking } from '../../domain/entities/booking';
import { EventsRemoteDataSource } from '../datasources/events.remote';
import { toEvent, toWorkshop, toBooking } from '../mappers/events.mapper';

export class EventsRepositoryImpl implements EventsRepository {
  constructor(private readonly remote: EventsRemoteDataSource) {}

  async listEvents(filter?: string): Promise<AppResult<Event[]>> {
    try {
      return ok((await this.remote.listEvents(filter)).map(toEvent));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async getEvent(id: string): Promise<AppResult<Event>> {
    try {
      return ok(toEvent(await this.remote.getEvent(id)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async book(eventId: string): Promise<AppResult<Booking>> {
    try {
      return ok(toBooking(await this.remote.book(eventId)));
    } catch (e) {
      return err(AppError.from(e));
    }
  }

  async listWorkshops(): Promise<AppResult<Workshop[]>> {
    try {
      return ok((await this.remote.listWorkshops()).map(toWorkshop));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}
