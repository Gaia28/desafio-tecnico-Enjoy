import { describe, it, expect, beforeEach } from 'vitest'
import { LeaveWaitlistUseCase } from '../leave-waitlist-use-case'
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
let sut: LeaveWaitlistUseCase

describe('LeaveWaitlistUseCase', () => {
  beforeEach(() => {
    eventsRepository = new InMemoryEventsRepository()
    reservationsRepository = new InMemoryReservationsRepository()
    sut = new LeaveWaitlistUseCase(eventsRepository, reservationsRepository)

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

  it('404 quando o evento não existe', async () => {
    const result = await sut.execute({
      eventId: 'nao-existe',
      memberEmail: 'ana@x.com',
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) expect(result.value.props.statusCode).toBe(404)
  })

  it('404 quando o e-mail não está na fila', async () => {
    const result = await sut.execute({
      eventId: 'event-1',
      memberEmail: 'ana@x.com',
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) {
      expect(result.value.props.statusCode).toBe(404)
      expect(result.value.props.errors[0].message).toBe(
        'Você não está na lista de espera deste evento',
      )
    }
  })

  it('404 quando já saiu da fila antes', async () => {
    addReservation('ana@x.com', 'cancelled')

    const result = await sut.execute({
      eventId: 'event-1',
      memberEmail: 'ana@x.com',
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) expect(result.value.props.statusCode).toBe(404)
  })

  it('não cancela a reserva de quem está confirmado', async () => {
    const confirmed = addReservation('ana@x.com', 'confirmed')

    const result = await sut.execute({
      eventId: 'event-1',
      memberEmail: 'ana@x.com',
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) {
      expect(result.value.props.statusCode).toBe(404)
      expect(result.value.props.errors[0].message).toBe(
        'Você não está na lista de espera; você tem uma reserva confirmada',
      )
    }
    expect(confirmed.status).toBe('confirmed')
  })

  it('tira da fila sem promover ninguém, e os de trás sobem', async () => {
    addReservation('a@x.com', 'confirmed')
    addReservation('b@x.com', 'confirmed')
    const leaving = addReservation('ana@x.com', 'waitlisted', '10:00')
    addReservation('bia@x.com', 'waitlisted', '11:00')

    const result = await sut.execute({
      eventId: 'event-1',
      memberEmail: ' ANA@x.com ',
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.reservation.equals(leaving)).toBe(true)
      expect(result.value.reservation.status).toBe('cancelled')
    }

    expect(
      await reservationsRepository.countByEventIdAndStatus(
        'event-1',
        'confirmed',
      ),
    ).toBe(2)

    const waitlist =
      await reservationsRepository.findWaitlistedByEventId('event-1')
    expect(waitlist.map((item) => item.memberEmail)).toEqual(['bia@x.com'])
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
