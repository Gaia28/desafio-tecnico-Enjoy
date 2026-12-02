import { Entity } from '@/core/entities/entity'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Optional } from '@/core/types/optional'

export interface ReservationProps {
  eventId: string
  memberName: string
  memberEmail: string
  createdAt: Date
}

export class Reservation extends Entity<ReservationProps> {
  get eventId() {
    return this.props.eventId
  }

  get memberName() {
    return this.props.memberName
  }

  get memberEmail() {
    return this.props.memberEmail
  }

  get createdAt() {
    return this.props.createdAt
  }

  static create(
    props: Optional<ReservationProps, 'createdAt'>,
    id?: UniqueEntityID,
  ) {
    return new Reservation(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    )
  }
}
