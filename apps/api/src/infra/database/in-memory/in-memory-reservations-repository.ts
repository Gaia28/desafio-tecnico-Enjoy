import { Injectable } from '@nestjs/common'
import {
  Reservation,
  ReservationStatus,
} from '@/domain/enterprise/entities/reservation'
import { ReservationsRepository } from '@/domain/application/repositories/reservations-repository'

@Injectable()
export class InMemoryReservationsRepository implements ReservationsRepository {
  public items: Reservation[] = []

  async countByEventIdAndStatus(
    eventId: string,
    status: ReservationStatus,
  ): Promise<number> {
    return this.items.filter(
      (reservation) =>
        reservation.eventId === eventId && reservation.status === status,
    ).length
  }

  async findActiveByEventIdAndEmail(
    eventId: string,
    email: string,
  ): Promise<Reservation | null> {
    return (
      this.items.find(
        (reservation) =>
          reservation.eventId === eventId &&
          reservation.memberEmail === email &&
          reservation.isActive,
      ) ?? null
    )
  }

  async findWaitlistedByEventId(eventId: string): Promise<Reservation[]> {
    // O sort do JS é estável: em empate de createdAt, vale a ordem de inserção.
    return this.items
      .filter(
        (reservation) =>
          reservation.eventId === eventId &&
          reservation.status === 'waitlisted',
      )
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
  }

  async create(reservation: Reservation): Promise<void> {
    this.items.push(reservation)
  }

  async save(reservation: Reservation): Promise<void> {
    const index = this.items.findIndex((item) => item.equals(reservation))

    if (index >= 0) {
      this.items[index] = reservation
    }
  }
}
