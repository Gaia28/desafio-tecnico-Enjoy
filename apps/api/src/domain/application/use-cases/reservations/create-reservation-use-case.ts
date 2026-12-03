import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { UseCaseError } from '@/core/errors/use-case-error'
import { Reservation } from '@/domain/enterprise/entities/reservation'
import { EventsRepository } from '@/domain/application/repositories/events-repository'
import { ReservationsRepository } from '@/domain/application/repositories/reservations-repository'

interface CreateReservationRequest {
  eventId: string
  memberName: string
  memberEmail: string
}

type CreateReservationResponse = Either<
  UseCaseError<CreateReservationRequest>,
  { reservation: Reservation }
>

@Injectable()
export class CreateReservationUseCase {
  constructor(
    private eventsRepository: EventsRepository,
    private reservationsRepository: ReservationsRepository,
  ) {}

  async execute(
    request: CreateReservationRequest,
  ): Promise<CreateReservationResponse> {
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

    const existing =
      await this.reservationsRepository.findActiveByEventIdAndEmail(
        request.eventId,
        memberEmail,
      )

    if (existing) {
      return left(
        new UseCaseError({
          statusCode: 409,
          errors: [
            {
              message: 'Você já tem uma reserva neste evento',
              path: ['memberEmail'],
            },
          ],
        }),
      )
    }

    const reservedCount =
      await this.reservationsRepository.countByEventIdAndStatus(
        request.eventId,
        'confirmed',
      )

    if (reservedCount >= event.capacity) {
      return left(
        new UseCaseError({
          statusCode: 409,
          errors: [{ message: 'Evento esgotado' }],
        }),
      )
    }

    const reservation = Reservation.create({
      eventId: request.eventId,
      memberName: request.memberName.trim(),
      memberEmail,
    })

    await this.reservationsRepository.create(reservation)

    return right({ reservation })
  }
}
