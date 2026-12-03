import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { UseCaseError } from '@/core/errors/use-case-error'
import { Event } from '@/domain/enterprise/entities/event'
import { Reservation } from '@/domain/enterprise/entities/reservation'
import { EventsRepository } from '@/domain/application/repositories/events-repository'
import { ReservationsRepository } from '@/domain/application/repositories/reservations-repository'

interface CancelReservationRequest {
  eventId: string
  memberEmail: string
}

type CancelReservationResponse = Either<
  UseCaseError<CancelReservationRequest>,
  { reservation: Reservation }
>

@Injectable()
export class CancelReservationUseCase {
  constructor(
    private eventsRepository: EventsRepository,
    private reservationsRepository: ReservationsRepository,
  ) {}

  async execute(
    request: CancelReservationRequest,
  ): Promise<CancelReservationResponse> {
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
            { message: 'Nenhuma reserva encontrada', path: ['memberEmail'] },
          ],
        }),
      )
    }

    // Quem está só na fila usa "sair da fila". Não tiramos ninguém da fila
    // sem a pessoa pedir.
    if (reservation.status === 'waitlisted') {
      return left(
        new UseCaseError({
          statusCode: 404,
          errors: [
            {
              message:
                'Você não tem reserva confirmada; você está na lista de espera',
              path: ['memberEmail'],
            },
          ],
        }),
      )
    }

    reservation.cancel()
    await this.reservationsRepository.save(reservation)

    // Depois de gravar o cancelamento: a vaga liberada precisa entrar na conta.
    await this.promoteWaitlist(event)

    return right({ reservation })
  }

  // Regra: enquanto houver vaga livre e gente na fila, promove o primeiro.
  // Com banco e mais de uma instância, cancelar + promover precisa ser uma
  // transação, com trava na fila do evento (ver pergunta 10a do planejamento).
  private async promoteWaitlist(event: Event) {
    const eventId = event.id.toString()

    const confirmed =
      await this.reservationsRepository.countByEventIdAndStatus(
        eventId,
        'confirmed',
      )
    const freeSeats = Math.max(0, event.capacity - confirmed)

    if (freeSeats === 0) return

    const waitlist =
      await this.reservationsRepository.findWaitlistedByEventId(eventId)

    for (const next of waitlist.slice(0, freeSeats)) {
      next.confirm()
      await this.reservationsRepository.save(next)
    }
  }
}
