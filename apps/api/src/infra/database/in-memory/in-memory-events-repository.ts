import { Injectable } from '@nestjs/common'
import { Event } from '@/domain/enterprise/entities/event'
import {
  EventsRepository,
  FindManyEventsParams,
} from '@/domain/application/repositories/events-repository'

@Injectable()
export class InMemoryEventsRepository implements EventsRepository {
  public items: Event[] = []

  async findById(id: string): Promise<Event | null> {
    return this.items.find((event) => event.id.toString() === id) ?? null
  }

  async findMany({ search }: FindManyEventsParams): Promise<Event[]> {
    const term = search?.trim().toLowerCase()

    return this.items
      .filter((event) => !term || event.title.toLowerCase().includes(term))
      .sort((a, b) => a.eventDate.getTime() - b.eventDate.getTime())
  }
}
