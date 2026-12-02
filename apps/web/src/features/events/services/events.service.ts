import { api } from "@/services/api-client";
import { EVENTS } from "@/services/endpoints";
import type {
  CreateReservationData,
  EventFilters,
  EventItem,
  Reservation,
} from "../types/event.types";

export async function listEvents(filters: EventFilters = {}): Promise<EventItem[]> {
  const params: Record<string, string> = {};
  if (filters.search) params.search = filters.search;

  return api.get<EventItem[]>(EVENTS.LIST, { params });
}

export async function getEvent(id: string): Promise<EventItem> {
  return api.get<EventItem>(EVENTS.GET(id));
}

export async function createReservation(
  eventId: string,
  data: CreateReservationData,
): Promise<Reservation> {
  return api.post<Reservation>(EVENTS.RESERVE(eventId), data);
}
