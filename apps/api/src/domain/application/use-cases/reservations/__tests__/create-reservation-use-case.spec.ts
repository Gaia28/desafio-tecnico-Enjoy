import { describe, it, expect, beforeEach } from 'vitest'
import { CreateReservationUseCase } from '../create-reservation-use-case'
import { InMemoryEventsRepository } from '@/infra/database/in-memory/in-memory-events-repository'
import { InMemoryReservationsRepository } from '@/infra/database/in-memory/in-memory-reservations-repository'
import { Event } from '@/domain/enterprise/entities/event'
import { Reservation } from '@/domain/enterprise/entities/reservation'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'

let eventsRepository: InMemoryEventsRepository
let reservationsRepository: InMemoryReservationsRepository
let sut: CreateReservationUseCase

describe('CreateReservationUseCase', () => {
  beforeEach(() => {
    eventsRepository = new InMemoryEventsRepository()
    reservationsRepository = new InMemoryReservationsRepository()
    sut = new CreateReservationUseCase(eventsRepository, reservationsRepository)

    eventsRepository.items.push(
      Event.create(
        {
          title: 'Imersão de Vendas',
          description: 'Descrição',
          city: 'Vila Velha',
          location: 'Sede',
          eventDate: new Date('2026-12-05'),
          startTime: '19:00',
          capacity: 10,
        },
        new UniqueEntityID('event-1'),
      ),
    )
  })

  it('cria a reserva quando o evento tem vaga', async () => {
    const result = await sut.execute({
      eventId: 'event-1',
      memberName: 'Ana',
      memberEmail: 'Ana@Exemplo.com',
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.reservation.eventId).toBe('event-1')
      expect(result.value.reservation.memberEmail).toBe('ana@exemplo.com')
    }
    expect(reservationsRepository.items).toHaveLength(1)
  })

  it('404 quando o evento não existe', async () => {
    const result = await sut.execute({
      eventId: 'nao-existe',
      memberName: 'Ana',
      memberEmail: 'ana@exemplo.com',
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) expect(result.value.props.statusCode).toBe(404)
  })

  it('409 quando o membro já tem reserva no evento', async () => {
    await sut.execute({
      eventId: 'event-1',
      memberName: 'Ana',
      memberEmail: 'ana@exemplo.com',
    })

    const result = await sut.execute({
      eventId: 'event-1',
      memberName: 'Ana',
      memberEmail: 'ANA@exemplo.com',
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) expect(result.value.props.statusCode).toBe(409)
    expect(reservationsRepository.items).toHaveLength(1)
  })

  it('confirma a reserva que ocupa a última vaga', async () => {
    fillEvent('event-1', 9)

    const result = await sut.execute({
      eventId: 'event-1',
      memberName: 'Ana',
      memberEmail: 'ana@exemplo.com',
    })

    expect(result.isRight()).toBe(true)
    expect(reservationsRepository.items).toHaveLength(10)
  })

  it('409 quando o evento está lotado', async () => {
    fillEvent('event-1', 10)

    const result = await sut.execute({
      eventId: 'event-1',
      memberName: 'Ana',
      memberEmail: 'ana@exemplo.com',
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) expect(result.value.props.statusCode).toBe(409)
    expect(reservationsRepository.items).toHaveLength(10)
  })
})

function fillEvent(eventId: string, amount: number) {
  for (let index = 1; index <= amount; index++) {
    reservationsRepository.items.push(
      Reservation.create({
        eventId,
        memberName: `Membro ${index}`,
        memberEmail: `membro${index}@exemplo.com`,
      }),
    )
  }
}
