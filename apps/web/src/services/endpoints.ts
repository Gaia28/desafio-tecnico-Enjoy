export const EVENTS = {
  LIST: "/events",
  GET: (id: string) => `/events/${id}`,
  RESERVE: (id: string) => `/events/${id}/reservations`,
  CANCEL: (id: string) => `/events/${id}/reservations/cancel`,
  LEAVE_WAITLIST: (id: string) => `/events/${id}/reservations/leave-waitlist`,
  RESERVATION_STATUS: (id: string) => `/events/${id}/reservations/status`,
} as const;
