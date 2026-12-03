import { Reservation } from '@/domain/enterprise/entities/reservation'

export class ReservationPresenter {
  static toHTTP(reservation: Reservation, position: number | null = null) {
    return {
      id: reservation.id.toString(),
      eventId: reservation.eventId,
      memberName: reservation.memberName,
      memberEmail: reservation.memberEmail,
      createdAt: reservation.createdAt,
      status: reservation.status,
      position,
    }
  }
}
