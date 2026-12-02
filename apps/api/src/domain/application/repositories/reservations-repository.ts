import { Reservation } from '@/domain/enterprise/entities/reservation'

export abstract class ReservationsRepository {
  abstract countByEventId(eventId: string): Promise<number>
  abstract findByEventIdAndEmail(
    eventId: string,
    email: string,
  ): Promise<Reservation | null>
  abstract create(reservation: Reservation): Promise<void>
}
