import { Event } from '@/domain/enterprise/entities/event'

export class EventPresenter {
  static toHTTP(event: Event, reservedCount: number) {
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
      availableSeats: event.capacity - reservedCount,
    }
  }
}
