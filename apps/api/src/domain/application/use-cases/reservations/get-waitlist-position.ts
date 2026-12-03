import { Reservation } from '@/domain/enterprise/entities/reservation'
import { ReservationsRepository } from '@/domain/application/repositories/reservations-repository'

export async function getWaitlistPosition(
  reservationsRepository: ReservationsRepository,
  reservation: Reservation,
): Promise<number> {
  const waitlist = await reservationsRepository.findWaitlistedByEventId(
    reservation.eventId,
  )

  return waitlist.findIndex((item) => item.equals(reservation)) + 1
}
