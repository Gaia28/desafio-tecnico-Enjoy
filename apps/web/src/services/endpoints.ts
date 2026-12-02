export const EVENTS = {
  LIST: "/events",
  GET: (id: string) => `/events/${id}`,
  RESERVE: (id: string) => `/events/${id}/reservations`,
} as const;
