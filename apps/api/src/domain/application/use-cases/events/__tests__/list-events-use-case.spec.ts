import { describe, it, expect, beforeEach } from 'vitest'
import { ListEventsUseCase } from '../list-events-use-case'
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
let sut: ListEventsUseCase

function makeEvent(id: string, title: string, eventDate: string) {
  return Event.create(
    {
      title,
      description: 'Descrição',
      city: 'Vila Velha',
      location: 'Sede',
      eventDate: new Date(eventDate),
      startTime: '19:00',
      capacity: 10,
    },
    new UniqueEntityID(id),
  )
}

describe('ListEventsUseCase', () => {
  beforeEach(() => {
    eventsRepository = new InMemoryEventsRepository()
    reservationsRepository = new InMemoryReservationsRepository()
    sut = new ListEventsUseCase(eventsRepository, reservationsRepository)

    eventsRepository.items.push(
      makeEvent('event-2', 'Noite de Networking', '2026-12-12'),
      makeEvent('event-1', 'Imersão de Vendas', '2026-12-05'),
    )
  })

  it('lista os eventos ordenados pela data', async () => {
    const result = await sut.execute({})

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.events.map(({ event }) => event.id.toString())).toEqual([
        'event-1',
        'event-2',
      ])
    }
  })

  it('busca pelo título sem diferenciar maiúsculas', async () => {
    const result = await sut.execute({ search: 'NETWORKING' })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.events).toHaveLength(1)
      expect(result.value.events[0].event.title).toBe('Noite de Networking')
    }
  })

  it('devolve quantas reservas cada evento tem', async () => {
    reservationsRepository.items.push(
      Reservation.create({
        eventId: 'event-1',
        memberName: 'Ana',
        memberEmail: 'ana@exemplo.com',
      }),
    )

    const result = await sut.execute({})

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      const imersao = result.value.events.find(
        ({ event }) => event.id.toString() === 'event-1',
      )
      expect(imersao?.reservedCount).toBe(1)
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

    const result = await sut.execute({})

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      const imersao = result.value.events.find(
        ({ event }) => event.id.toString() === 'event-1',
      )
      const networking = result.value.events.find(
        ({ event }) => event.id.toString() === 'event-2',
      )

      expect(imersao?.reservedCount).toBe(2)
      expect(imersao?.waitlistCount).toBe(3)
      expect(networking?.reservedCount).toBe(0)
      expect(networking?.waitlistCount).toBe(0)
    }
  })
})
