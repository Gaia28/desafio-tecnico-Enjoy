import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { UseCaseError } from '@/core/errors/use-case-error'
import { EventsRepository } from '@/domain/application/repositories/events-repository'
import { ReservationsRepository } from '@/domain/application/repositories/reservations-repository'
import { getWaitlistPosition } from './get-waitlist-position'

interface GetReservationStatusRequest {
  eventId: string
  memberEmail: string
}

export type MemberReservationStatus = 'confirmed' | 'waitlisted' | 'none'

type GetReservationStatusResponse = Either<
  UseCaseError<GetReservationStatusRequest>,
  { status: MemberReservationStatus; position: number | null }
>

@Injectable()
export class GetReservationStatusUseCase {
  constructor(
    private eventsRepository: EventsRepository,
    private reservationsRepository: ReservationsRepository,
  ) {}

  async execute(
    request: GetReservationStatusRequest,
  ): Promise<GetReservationStatusResponse> {
    const event = await this.eventsRepository.findById(request.eventId)

    if (!event) {
      return left(
        new UseCaseError({
          statusCode: 404,
          errors: [{ message: 'Evento não encontrado' }],
        }),
      )
    }

    const memberEmail = request.memberEmail.trim().toLowerCase()

    const reservation =
      await this.reservationsRepository.findActiveByEventIdAndEmail(
        request.eventId,
        memberEmail,
      )

    if (!reservation) {
      return right({ status: 'none', position: null })
    }

    if (reservation.status === 'waitlisted') {
      return right({
        status: 'waitlisted',
        position: await getWaitlistPosition(
          this.reservationsRepository,
          reservation,
        ),
      })
    }

    return right({ status: 'confirmed', position: null })
  }
}
