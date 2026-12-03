import { describe, it, expect, beforeEach } from 'vitest'
import { GetReservationStatusUseCase } from '../get-reservation-status-use-case'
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
let sut: GetReservationStatusUseCase

describe('GetReservationStatusUseCase', () => {
  beforeEach(() => {
    eventsRepository = new InMemoryEventsRepository()
    reservationsRepository = new InMemoryReservationsRepository()
    sut = new GetReservationStatusUseCase(
      eventsRepository,
      reservationsRepository,
    )

    eventsRepository.items.push(
      Event.create(
        {
          title: 'Imersão de Vendas',
          description: 'Descrição',
          city: 'Vila Velha',
          location: 'Sede',
          eventDate: new Date('2026-12-05'),
          startTime: '19:00',
          capacity: 1,
        },
        new UniqueEntityID('event-1'),
      ),
    )
  })

  it('404 quando o evento não existe', async () => {
    const result = await sut.execute({
      eventId: 'nao-existe',
      memberEmail: 'ana@x.com',
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) expect(result.value.props.statusCode).toBe(404)
  })

  it('none, e não erro, quando o e-mail não tem registro', async () => {
    const result = await sut.execute({
      eventId: 'event-1',
      memberEmail: 'ana@x.com',
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value).toEqual({ status: 'none', position: null })
    }
  })

  it('none quando o único registro do e-mail está cancelado', async () => {
    addReservation('ana@x.com', 'cancelled')

    const result = await sut.execute({
      eventId: 'event-1',
      memberEmail: 'ana@x.com',
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) expect(result.value.status).toBe('none')
  })

  it('confirmed, sem posição, para quem tem reserva', async () => {
    addReservation('ana@x.com', 'confirmed')

    const result = await sut.execute({
      eventId: 'event-1',
      memberEmail: ' ANA@x.com ',
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value).toEqual({ status: 'confirmed', position: null })
    }
  })

  it('waitlisted com a posição atual na fila', async () => {
    addReservation('a@x.com', 'confirmed')
    addReservation('bia@x.com', 'waitlisted', '10:00')
    addReservation('caio@x.com', 'waitlisted', '11:00')

    const result = await sut.execute({
      eventId: 'event-1',
      memberEmail: 'caio@x.com',
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value).toEqual({ status: 'waitlisted', position: 2 })
    }
  })

  it('a posição sobe quando alguém da frente sai da fila', async () => {
    addReservation('a@x.com', 'confirmed')
    const first = addReservation('bia@x.com', 'waitlisted', '10:00')
    addReservation('caio@x.com', 'waitlisted', '11:00')

    first.cancel()

    const result = await sut.execute({
      eventId: 'event-1',
      memberEmail: 'caio@x.com',
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) expect(result.value.position).toBe(1)
  })
})

function addReservation(
  memberEmail: string,
  status: ReservationStatus,
  time = '09:00',
) {
  const reservation = Reservation.create({
    eventId: 'event-1',
    memberName: 'Membro',
    memberEmail,
    status,
    createdAt: new Date(`2026-12-01T${time}:00Z`),
  })

  reservationsRepository.items.push(reservation)

  return reservation
}
