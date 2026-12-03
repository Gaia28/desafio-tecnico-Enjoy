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
  { reservation: Reservation; position: number | null }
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
              message:
                existing.status === 'waitlisted'
                  ? 'Você já está na lista de espera deste evento'
                  : 'Você já tem uma reserva neste evento',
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

    const isFull = reservedCount >= event.capacity

    const reservation = Reservation.create({
      eventId: request.eventId,
      memberName: request.memberName.trim(),
      memberEmail,
      status: isFull ? 'waitlisted' : 'confirmed',
    })

    await this.reservationsRepository.create(reservation)

    if (!isFull) {
      return right({ reservation, position: null })
    }

    return right({
      reservation,
      position: await this.getWaitlistPosition(reservation),
    })
  }

  // Posição = índice na fila ordenada por chegada + 1. Calculada sempre da
  // fila atual, nunca guardada.
  private async getWaitlistPosition(reservation: Reservation) {
    const waitlist = await this.reservationsRepository.findWaitlistedByEventId(
      reservation.eventId,
    )

    return waitlist.findIndex((item) => item.equals(reservation)) + 1
  }
}
