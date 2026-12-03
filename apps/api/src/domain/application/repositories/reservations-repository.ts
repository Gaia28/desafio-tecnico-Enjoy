import {
  Reservation,
  ReservationStatus,
} from '@/domain/enterprise/entities/reservation'

export abstract class ReservationsRepository {
  abstract countByEventIdAndStatus(
    eventId: string,
    status: ReservationStatus,
  ): Promise<number>

  abstract findActiveByEventIdAndEmail(
    eventId: string,
    email: string,
  ): Promise<Reservation | null>

  abstract findWaitlistedByEventId(eventId: string): Promise<Reservation[]>

  abstract create(reservation: Reservation): Promise<void>
  
  abstract save(reservation: Reservation): Promise<void>
}
