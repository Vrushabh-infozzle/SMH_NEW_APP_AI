import { z } from 'zod';

export const EventHostDtoSchema = z.object({
  name: z.string(),
  avatar: z.string(),
  role: z.string().optional(),
});

export const AgendaItemDtoSchema = z.object({
  title: z.string(),
  duration: z.string(),
});

export const EventDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  host: EventHostDtoSchema,
  date: z.string(),
  time: z.string(),
  price: z.number(),
  image: z.string(),
  location: z.string(),
  about: z.string(),
  spots_left: z.string(),
  type: z.string(),
  agenda: z.array(AgendaItemDtoSchema),
});

export const EventListDtoSchema = z.object({
  events: z.array(EventDtoSchema),
});

export const WorkshopDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  subtitle: z.string(),
  date: z.string(),
  image: z.string(),
  included: z.boolean(),
  subscription: z.boolean(),
  share_url: z.string(),
});

export const WorkshopListDtoSchema = z.object({
  workshops: z.array(WorkshopDtoSchema),
});

export const BookingFeeDtoSchema = z.object({
  label: z.string(),
  amount: z.number(),
});

export const BookingDtoSchema = z.object({
  id: z.string(),
  event_id: z.string(),
  event_title: z.string(),
  date: z.string(),
  image: z.string(),
  ticket_price: z.number(),
  fees: z.array(BookingFeeDtoSchema),
  total: z.number(),
  status: z.string(),
});

export type EventHostDto = z.infer<typeof EventHostDtoSchema>;
export type AgendaItemDto = z.infer<typeof AgendaItemDtoSchema>;
export type EventDto = z.infer<typeof EventDtoSchema>;
export type EventListDto = z.infer<typeof EventListDtoSchema>;
export type WorkshopDto = z.infer<typeof WorkshopDtoSchema>;
export type WorkshopListDto = z.infer<typeof WorkshopListDtoSchema>;
export type BookingFeeDto = z.infer<typeof BookingFeeDtoSchema>;
export type BookingDto = z.infer<typeof BookingDtoSchema>;
