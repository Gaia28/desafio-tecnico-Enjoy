export interface EventItem {
  id: string;
  title: string;
  description: string;
  city: string;
  location: string;
  eventDate: string;
  startTime: string;
  capacity: number;
  reservedCount: number;
  availableSeats: number;
  waitlistCount: number;
}

export type ReservationStatus = "confirmed" | "waitlisted" | "cancelled";

export interface Reservation {
  id: string;
  eventId: string;
  memberName: string;
  memberEmail: string;
  createdAt: string;
  status: ReservationStatus;
  position: number | null;
}

export interface ReservationSituation {
  status: "confirmed" | "waitlisted" | "none";
  position: number | null;
}

export interface MemberEmailData {
  memberEmail: string;
}

export interface CreateReservationData {
  memberName: string;
  memberEmail: string;
}

export interface EventFilters {
  search?: string;
}
