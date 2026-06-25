import { httpClient } from '@/core/http/client';
import {
  EventListDtoSchema,
  EventDtoSchema,
  WorkshopListDtoSchema,
  BookingDtoSchema,
  type EventDto,
  type WorkshopDto,
  type BookingDto,
} from '../dto/events.dto';

/** Talks to the REST API. In mock mode MSW intercepts these exact requests. */
export class EventsRemoteDataSource {
  async listEvents(filter?: string): Promise<EventDto[]> {
    const res = await httpClient.get('/events', {
      params: filter ? { type: filter } : undefined,
    });
    return EventListDtoSchema.parse(res.data).events;
  }

  async getEvent(id: string): Promise<EventDto> {
    const res = await httpClient.get(`/events/${id}`);
    return EventDtoSchema.parse(res.data);
  }

  async book(eventId: string): Promise<BookingDto> {
    const res = await httpClient.post(`/events/${eventId}/book`);
    return BookingDtoSchema.parse(res.data);
  }

  async listWorkshops(): Promise<WorkshopDto[]> {
    const res = await httpClient.get('/workshops');
    return WorkshopListDtoSchema.parse(res.data).workshops;
  }
}
