import { Injectable } from '@nestjs/common'
import { Reservation } from '@/domain/enterprise/entities/reservation'
import { ReservationsRepository } from '@/domain/application/repositories/reservations-repository'

@Injectable()
export class InMemoryReservationsRepository implements ReservationsRepository {
  public items: Reservation[] = []

  async countByEventId(eventId: string): Promise<number> {
    return this.items.filter((reservation) => reservation.eventId === eventId)
      .length
  }

  async findByEventIdAndEmail(
    eventId: string,
    email: string,
  ): Promise<Reservation | null> {
    return (
      this.items.find(
        (reservation) =>
          reservation.eventId === eventId && reservation.memberEmail === email,
      ) ?? null
    )
  }

  async create(reservation: Reservation): Promise<void> {
    this.items.push(reservation)
  }
}
