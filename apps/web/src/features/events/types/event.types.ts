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
}

export interface Reservation {
  id: string;
  eventId: string;
  memberName: string;
  memberEmail: string;
  createdAt: string;
}

export interface CreateReservationData {
  memberName: string;
  memberEmail: string;
}

export interface EventFilters {
  search?: string;
}
