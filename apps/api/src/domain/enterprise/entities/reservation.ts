import { Entity } from '@/core/entities/entity'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Optional } from '@/core/types/optional'

export type ReservationStatus = 'confirmed' | 'waitlisted' | 'cancelled'

export interface ReservationProps {
  eventId: string
  memberName: string
  memberEmail: string
  status: ReservationStatus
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

  get status() {
    return this.props.status
  }

  get isActive() {
    return this.props.status !== 'cancelled'
  }

  get createdAt() {
    return this.props.createdAt
  }



  confirm() {
    if (this.props.status !== 'waitlisted') {
      throw new Error(
        `Só é possível confirmar quem está na fila (status atual: ${this.props.status})`,
      )
    }

    this.props.status = 'confirmed'
  }

  cancel() {
    if (this.props.status === 'cancelled') {
      throw new Error('Este registro já está cancelado')
    }

    this.props.status = 'cancelled'
  }

  static create(
    props: Optional<ReservationProps, 'status' | 'createdAt'>,
    id?: UniqueEntityID,
  ) {
    return new Reservation(
      {
        ...props,

        status: props.status ?? 'confirmed',
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    )
  }
}
