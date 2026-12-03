import { describe, it, expect, beforeEach } from 'vitest'
import { GetEventUseCase } from '../get-event-use-case'
import { InMemoryEventsRepository } from '@/infra/database/in-memory/in-memory-events-repository'
import { InMemoryReservationsRepository } from '@/infra/database/in-memory/in-memory-reservations-repository'
import { Event } from '@/domain/enterprise/entities/event'
import {
  Reservation,
  ReservationStatus,
} from '@/domain/enterprise/entities/reservation'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'

let eventsRepository: InMemoryEventsRepository
let reservationsRepository: InMemoryReservationsRepository
let sut: GetEventUseCase

describe('GetEventUseCase', () => {
  beforeEach(() => {
    eventsRepository = new InMemoryEventsRepository()
    reservationsRepository = new InMemoryReservationsRepository()
    sut = new GetEventUseCase(eventsRepository, reservationsRepository)

    eventsRepository.items.push(
      Event.create(
        {
          title: 'Imersão de Vendas',
          description: 'Descrição',
          city: 'Vila Velha',
          location: 'Sede',
          eventDate: new Date('2026-12-05'),
          startTime: '19:00',
          capacity: 2,
        },
        new UniqueEntityID('event-1'),
      ),
    )
  })

  it('devolve 404 quando o evento não existe', async () => {
    const result = await sut.execute({ eventId: 'nao-existe' })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) {
      expect(result.value.props.statusCode).toBe(404)
    }
  })

  it('conta como vaga ocupada só as confirmadas e devolve o tamanho da fila', async () => {
    const statuses: ReservationStatus[] = [
      'confirmed',
      'confirmed',
      'waitlisted',
      'waitlisted',
      'waitlisted',
      'cancelled',
    ]

    reservationsRepository.items.push(
      ...statuses.map((status, index) =>
        Reservation.create({
          eventId: 'event-1',
          memberName: `Membro ${index + 1}`,
          memberEmail: `membro${index + 1}@exemplo.com`,
          status,
        }),
      ),
    )

    const result = await sut.execute({ eventId: 'event-1' })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.reservedCount).toBe(2)
      expect(result.value.waitlistCount).toBe(3)
    }
  })
})
