import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { UseCaseError } from '@/core/errors/use-case-error'
import { Event } from '@/domain/enterprise/entities/event'
import { EventsRepository } from '@/domain/application/repositories/events-repository'
import { ReservationsRepository } from '@/domain/application/repositories/reservations-repository'

interface GetEventRequest {
  eventId: string
}

type GetEventResponse = Either<
  UseCaseError<unknown>,
  { event: Event; reservedCount: number }
>

@Injectable()
export class GetEventUseCase {
  constructor(
    private eventsRepository: EventsRepository,
    private reservationsRepository: ReservationsRepository,
  ) {}

  async execute(request: GetEventRequest): Promise<GetEventResponse> {
    const event = await this.eventsRepository.findById(request.eventId)

    if (!event) {
      return left(
        new UseCaseError({
          statusCode: 404,
          errors: [{ message: 'Evento não encontrado' }],
        }),
      )
    }

    const reservedCount =
      await this.reservationsRepository.countByEventIdAndStatus(
        request.eventId,
        'confirmed',
      )

    return right({ event, reservedCount })
  }
}
