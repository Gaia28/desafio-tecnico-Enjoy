import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { UseCaseError } from '@/core/errors/use-case-error'
import { Reservation } from '@/domain/enterprise/entities/reservation'
import { EventsRepository } from '@/domain/application/repositories/events-repository'
import { ReservationsRepository } from '@/domain/application/repositories/reservations-repository'

interface LeaveWaitlistRequest {
  eventId: string
  memberEmail: string
}

type LeaveWaitlistResponse = Either<
  UseCaseError<LeaveWaitlistRequest>,
  { reservation: Reservation }
>

@Injectable()
export class LeaveWaitlistUseCase {
  constructor(
    private eventsRepository: EventsRepository,
    private reservationsRepository: ReservationsRepository,
  ) {}

  async execute(request: LeaveWaitlistRequest): Promise<LeaveWaitlistResponse> {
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
      return left(
        new UseCaseError({
          statusCode: 404,
          errors: [
            {
              message: 'Você não está na lista de espera deste evento',
              path: ['memberEmail'],
            },
          ],
        }),
      )
    }

    // Quem tem reserva confirmada usa "cancelar reserva". Não cancelamos a
    // vaga de ninguém sem a pessoa pedir.
    if (reservation.status === 'confirmed') {
      return left(
        new UseCaseError({
          statusCode: 404,
          errors: [
            {
              message:
                'Você não está na lista de espera; você tem uma reserva confirmada',
              path: ['memberEmail'],
            },
          ],
        }),
      )
    }

    reservation.cancel()
    await this.reservationsRepository.save(reservation)

    // Sem promoção: sair da fila não libera vaga. Os de trás sobem sozinhos,
    // porque a posição é calculada a partir da fila atual.
    return right({ reservation })
  }
}
