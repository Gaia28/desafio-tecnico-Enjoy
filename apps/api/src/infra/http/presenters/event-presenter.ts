import { Event } from '@/domain/enterprise/entities/event'

interface EventCounts {
  reservedCount: number
  waitlistCount: number
}

export class EventPresenter {
  static toHTTP(event: Event, { reservedCount, waitlistCount }: EventCounts) {
    return {
      id: event.id.toString(),
      title: event.title,
      description: event.description,
      city: event.city,
      location: event.location,
      eventDate: event.eventDate,
      startTime: event.startTime,
      capacity: event.capacity,
      reservedCount,
      // Nunca negativo, mesmo se os dados vierem com mais reservas que vagas.
      availableSeats: Math.max(0, event.capacity - reservedCount),
      waitlistCount,
    }
  }
}
