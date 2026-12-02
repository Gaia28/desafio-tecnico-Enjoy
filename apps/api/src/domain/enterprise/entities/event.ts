import { Entity } from '@/core/entities/entity'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Optional } from '@/core/types/optional'

export interface EventProps {
  title: string
  description: string
  city: string
  location: string
  eventDate: Date
  startTime: string
  capacity: number
  createdAt: Date
}

export class Event extends Entity<EventProps> {
  get title() {
    return this.props.title
  }

  get description() {
    return this.props.description
  }

  get city() {
    return this.props.city
  }

  get location() {
    return this.props.location
  }

  get eventDate() {
    return this.props.eventDate
  }

  get startTime() {
    return this.props.startTime
  }

  get capacity() {
    return this.props.capacity
  }

  get createdAt() {
    return this.props.createdAt
  }

  static create(props: Optional<EventProps, 'createdAt'>, id?: UniqueEntityID) {
    return new Event(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    )
  }
}
