import { Injectable } from '@nestjs/common'
import { Either, right } from '@/core/either'
import { UseCaseError } from '@/core/errors/use-case-error'
import { Event } from '@/domain/enterprise/entities/event'
import { EventsRepository } from '@/domain/application/repositories/events-repository'
import { ReservationsRepository } from '@/domain/application/repositories/reservations-repository'

interface ListEventsRequest {
  search?: string
}

type ListEventsResponse = Either<
  UseCaseError<unknown>,
  { events: { event: Event; reservedCount: number; waitlistCount: number }[] }
>

@Injectable()
export class ListEventsUseCase {
  constructor(
    private eventsRepository: EventsRepository,
    private reservationsRepository: ReservationsRepository,
  ) {}

  async execute(request: ListEventsRequest): Promise<ListEventsResponse> {
    const events = await this.eventsRepository.findMany({
      search: request.search,
    })

    const withCounts = await Promise.all(
      events.map(async (event) => ({
        event,
        reservedCount:
          await this.reservationsRepository.countByEventIdAndStatus(
            event.id.toString(),
            'confirmed',
          ),
        waitlistCount:
          await this.reservationsRepository.countByEventIdAndStatus(
            event.id.toString(),
            'waitlisted',
          ),
      })),
    )

    return right({ events: withCounts })
  }
}
