import { Event } from '@/domain/enterprise/entities/event'

export interface FindManyEventsParams {
  search?: string
}

export abstract class EventsRepository {
  abstract findById(id: string): Promise<Event | null>
  abstract findMany(params: FindManyEventsParams): Promise<Event[]>
}
