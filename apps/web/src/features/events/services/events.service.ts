import { api } from "@/services/api-client";
import { EVENTS } from "@/services/endpoints";
import type {
  CreateReservationData,
  EventFilters,
  EventItem,
  MemberEmailData,
  Reservation,
  ReservationSituation,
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

export async function cancelReservation(
  eventId: string,
  data: MemberEmailData,
): Promise<Reservation> {
  return api.post<Reservation>(EVENTS.CANCEL(eventId), data);
}

export async function leaveWaitlist(
  eventId: string,
  data: MemberEmailData,
): Promise<Reservation> {
  return api.post<Reservation>(EVENTS.LEAVE_WAITLIST(eventId), data);
}

export async function getReservationStatus(
  eventId: string,
  email: string,
): Promise<ReservationSituation> {
  return api.get<ReservationSituation>(EVENTS.RESERVATION_STATUS(eventId), {
    params: { email },
  });
}
