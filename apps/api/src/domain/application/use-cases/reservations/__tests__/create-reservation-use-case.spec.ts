import { describe, it, expect, beforeEach } from 'vitest'
import { CreateReservationUseCase } from '../create-reservation-use-case'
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

  it('coloca na fila, em vez de recusar, quando o evento está lotado', async () => {
    fillEvent('event-1', 10)

    const result = await reserve('ana@exemplo.com')

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.reservation.status).toBe('waitlisted')
      expect(result.value.position).toBe(1)
    }
    expect(reservationsRepository.items).toHaveLength(11)
    expect(
      await reservationsRepository.countByEventIdAndStatus(
        'event-1',
        'confirmed',
      ),
    ).toBe(10)
  })

  it('devolve status confirmed e position null quando há vaga', async () => {
    const result = await reserve('ana@exemplo.com')

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.reservation.status).toBe('confirmed')
      expect(result.value.position).toBeNull()
    }
  })

  it('dá a posição pela ordem de chegada na fila', async () => {
    fillEvent('event-1', 10)

    await reserve('ana@exemplo.com')
    await reserve('bia@exemplo.com')
    const result = await reserve('caio@exemplo.com')

    expect(result.isRight()).toBe(true)
    if (result.isRight()) expect(result.value.position).toBe(3)
  })

  it('409 com mensagem própria quando o e-mail já está na fila', async () => {
    fillEvent('event-1', 10)
    await reserve('ana@exemplo.com')

    const result = await reserve(' ANA@exemplo.com ')

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) {
      expect(result.value.props.statusCode).toBe(409)
      expect(result.value.props.errors[0].message).toBe(
        'Você já está na lista de espera deste evento',
      )
    }
    expect(reservationsRepository.items).toHaveLength(11)
  })

  it('não conta reservas canceladas nem a fila como vaga ocupada', async () => {
    fillEvent('event-1', 9)
    fillEvent('event-1', 1, 'cancelled', 'cancelado')
    fillEvent('event-1', 2, 'waitlisted', 'fila')

    const result = await reserve('ana@exemplo.com')

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.reservation.status).toBe('confirmed')
    }
  })

  it('permite reservar de novo depois de cancelar, criando outro registro', async () => {
    const first = await reserve('ana@exemplo.com')
    if (first.isRight()) first.value.reservation.cancel()

    const result = await reserve('ana@exemplo.com')

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.reservation.status).toBe('confirmed')
    }
    expect(reservationsRepository.items).toHaveLength(2)
  })

  it('quem cancelou e volta com o evento lotado vai para o fim da fila', async () => {
    fillEvent('event-1', 10, 'waitlisted', 'fila')
    fillEvent('event-1', 10)
    reservationsRepository.items
      .find((item) => item.memberEmail === 'fila1@exemplo.com')
      ?.cancel()

    const result = await reserve('fila1@exemplo.com')

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.reservation.status).toBe('waitlisted')
      // 10 na fila, 1 saiu: ficaram 9 na frente.
      expect(result.value.position).toBe(10)
    }
  })
})

function reserve(memberEmail: string) {
  return sut.execute({ eventId: 'event-1', memberName: 'Membro', memberEmail })
}

function fillEvent(
  eventId: string,
  amount: number,
  status: ReservationStatus = 'confirmed',
  prefix = 'membro',
) {
  for (let index = 1; index <= amount; index++) {
    reservationsRepository.items.push(
      Reservation.create({
        eventId,
        memberName: `Membro ${index}`,
        memberEmail: `${prefix}${index}@exemplo.com`,
        status,
      }),
    )
  }
}
