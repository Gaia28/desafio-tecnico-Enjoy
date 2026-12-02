import { Reservation } from '@/domain/enterprise/entities/reservation'

export class ReservationPresenter {
  static toHTTP(reservation: Reservation) {
    return {
      id: reservation.id.toString(),
      eventId: reservation.eventId,
      memberName: reservation.memberName,
      memberEmail: reservation.memberEmail,
      createdAt: reservation.createdAt,
    }
  }
}
