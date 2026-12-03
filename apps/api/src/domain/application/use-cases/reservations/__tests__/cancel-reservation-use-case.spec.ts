import { describe, it, expect, beforeEach } from 'vitest'
import { CancelReservationUseCase } from '../cancel-reservation-use-case'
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
let sut: CancelReservationUseCase

describe('CancelReservationUseCase', () => {
  beforeEach(() => {
    eventsRepository = new InMemoryEventsRepository()
    reservationsRepository = new InMemoryReservationsRepository()
    sut = new CancelReservationUseCase(eventsRepository, reservationsRepository)

    eventsRepository.items.push(makeEvent('event-1'), makeEvent('event-2'))
  })

  it('404 quando o evento não existe', async () => {
    const result = await sut.execute({
      eventId: 'nao-existe',
      memberEmail: 'ana@x.com',
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) expect(result.value.props.statusCode).toBe(404)
  })

  it('404 quando o e-mail não tem registro ativo no evento', async () => {
    const result = await sut.execute({
      eventId: 'event-1',
      memberEmail: 'ana@x.com',
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) {
      expect(result.value.props.statusCode).toBe(404)
      expect(result.value.props.errors[0].message).toBe(
        'Nenhuma reserva encontrada',
      )
    }
  })

  it('404 quando a reserva já foi cancelada', async () => {
    addReservation('ana@x.com', 'cancelled')

    const result = await sut.execute({
      eventId: 'event-1',
      memberEmail: 'ana@x.com',
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) expect(result.value.props.statusCode).toBe(404)
  })

  it('não tira da fila quem está só na fila', async () => {
    addReservation('a@x.com', 'confirmed')
    addReservation('b@x.com', 'confirmed')
    const waiting = addReservation('ana@x.com', 'waitlisted')

    const result = await sut.execute({
      eventId: 'event-1',
      memberEmail: 'ana@x.com',
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) {
      expect(result.value.props.statusCode).toBe(404)
      expect(result.value.props.errors[0].message).toBe(
        'Você não tem reserva confirmada; você está na lista de espera',
      )
    }
    expect(waiting.status).toBe('waitlisted')
  })

  it('cancela a reserva e libera a vaga quando não há fila', async () => {
    const reservation = addReservation('ana@x.com', 'confirmed')
    addReservation('bia@x.com', 'confirmed')

    const result = await sut.execute({
      eventId: 'event-1',
      memberEmail: 'ana@x.com',
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.reservation.equals(reservation)).toBe(true)
      expect(result.value.reservation.status).toBe('cancelled')
    }
    expect(await countConfirmed('event-1')).toBe(1)
  })

  it('promove o primeiro da fila por ordem de chegada', async () => {
    addReservation('ana@x.com', 'confirmed')
    addReservation('bia@x.com', 'confirmed')
    // Inseridos fora de ordem: quem manda é o createdAt.
    const second = addReservation('caio@x.com', 'waitlisted', '11:00')
    const first = addReservation('duda@x.com', 'waitlisted', '10:00')

    const result = await sut.execute({
      eventId: 'event-1',
      memberEmail: 'ana@x.com',
    })

    expect(result.isRight()).toBe(true)
    expect(first.status).toBe('confirmed')
    expect(second.status).toBe('waitlisted')
    expect(await countConfirmed('event-1')).toBe(2)

    const waitlist =
      await reservationsRepository.findWaitlistedByEventId('event-1')
    expect(waitlist.map((item) => item.memberEmail)).toEqual(['caio@x.com'])
  })

  it('normaliza o e-mail antes de buscar', async () => {
    const reservation = addReservation('ana@x.com', 'confirmed')

    const result = await sut.execute({
      eventId: 'event-1',
      memberEmail: ' ANA@x.com ',
    })

    expect(result.isRight()).toBe(true)
    expect(reservation.status).toBe('cancelled')
  })

  it('não mexe em reservas nem na fila de outro evento', async () => {
    addReservation('ana@x.com', 'confirmed')
    addReservation('ana@x.com', 'confirmed', '10:00', 'event-2')
    addReservation('bia@x.com', 'confirmed', '10:00', 'event-2')
    const otherWaiting = addReservation(
      'caio@x.com',
      'waitlisted',
      '10:00',
      'event-2',
    )

    await sut.execute({ eventId: 'event-1', memberEmail: 'ana@x.com' })

    expect(await countConfirmed('event-2')).toBe(2)
    expect(otherWaiting.status).toBe('waitlisted')
  })
})

function makeEvent(id: string) {
  return Event.create(
    {
      title: 'Imersão de Vendas',
      description: 'Descrição',
      city: 'Vila Velha',
      location: 'Sede',
      eventDate: new Date('2026-12-05'),
      startTime: '19:00',
      capacity: 2,
    },
    new UniqueEntityID(id),
  )
}

function addReservation(
  memberEmail: string,
  status: ReservationStatus,
  time = '09:00',
  eventId = 'event-1',
) {
  const reservation = Reservation.create({
    eventId,
    memberName: 'Membro',
    memberEmail,
    status,
    createdAt: new Date(`2026-12-01T${time}:00Z`),
  })

  reservationsRepository.items.push(reservation)

  return reservation
}

function countConfirmed(eventId: string) {
  return reservationsRepository.countByEventIdAndStatus(eventId, 'confirmed')
}
