import { describe, it, expect, beforeEach } from 'vitest'
import { InMemoryReservationsRepository } from '../in-memory-reservations-repository'
import {
  Reservation,
  ReservationStatus,
} from '@/domain/enterprise/entities/reservation'

let repository: InMemoryReservationsRepository

function addReservation(
  overrides: {
    eventId?: string
    memberEmail?: string
    status?: ReservationStatus
    createdAt?: Date
  } = {},
) {
  const reservation = Reservation.create({
    eventId: overrides.eventId ?? 'event-1',
    memberName: 'Membro',
    memberEmail: overrides.memberEmail ?? 'membro@exemplo.com',
    status: overrides.status,
    createdAt: overrides.createdAt,
  })

  repository.items.push(reservation)

  return reservation
}

describe('InMemoryReservationsRepository', () => {
  beforeEach(() => {
    repository = new InMemoryReservationsRepository()
  })

  it('conta por evento e status', async () => {
    addReservation({ memberEmail: 'a@x.com', status: 'confirmed' })
    addReservation({ memberEmail: 'b@x.com', status: 'confirmed' })
    addReservation({ memberEmail: 'c@x.com', status: 'waitlisted' })
    addReservation({ memberEmail: 'd@x.com', status: 'cancelled' })
    addReservation({ eventId: 'event-2', status: 'confirmed' })

    const count = (status: ReservationStatus) =>
      repository.countByEventIdAndStatus('event-1', status)

    expect(await count('confirmed')).toBe(2)
    expect(await count('waitlisted')).toBe(1)
    expect(await count('cancelled')).toBe(1)
  })

  describe('findActiveByEventIdAndEmail', () => {
    it('ignora registros cancelados', async () => {
      addReservation({ memberEmail: 'ana@x.com', status: 'cancelled' })

      expect(
        await repository.findActiveByEventIdAndEmail('event-1', 'ana@x.com'),
      ).toBeNull()
    })

    it('encontra o registro ativo mesmo com um cancelado antes', async () => {
      addReservation({ memberEmail: 'ana@x.com', status: 'cancelled' })
      const active = addReservation({
        memberEmail: 'ana@x.com',
        status: 'waitlisted',
      })

      const found = await repository.findActiveByEventIdAndEmail(
        'event-1',
        'ana@x.com',
      )

      expect(found?.equals(active)).toBe(true)
    })

    it('não encontra o registro de outro evento', async () => {
      addReservation({ eventId: 'event-2', memberEmail: 'ana@x.com' })

      expect(
        await repository.findActiveByEventIdAndEmail('event-1', 'ana@x.com'),
      ).toBeNull()
    })
  })

  describe('findWaitlistedByEventId', () => {
    it('devolve só a fila do evento, por ordem de chegada', async () => {
      const third = addReservation({
        memberEmail: 'c@x.com',
        status: 'waitlisted',
        createdAt: new Date('2026-12-01T12:00:00Z'),
      })
      const first = addReservation({
        memberEmail: 'a@x.com',
        status: 'waitlisted',
        createdAt: new Date('2026-12-01T10:00:00Z'),
      })
      const second = addReservation({
        memberEmail: 'b@x.com',
        status: 'waitlisted',
        createdAt: new Date('2026-12-01T11:00:00Z'),
      })
      addReservation({ memberEmail: 'd@x.com', status: 'confirmed' })
      addReservation({ memberEmail: 'e@x.com', status: 'cancelled' })
      addReservation({ eventId: 'event-2', status: 'waitlisted' })

      const waitlist = await repository.findWaitlistedByEventId('event-1')

      expect(waitlist.map((r) => r.memberEmail)).toEqual([
        first.memberEmail,
        second.memberEmail,
        third.memberEmail,
      ])
    })

    it('mantém a ordem de inserção quando o createdAt empata', async () => {
      const sameTime = new Date('2026-12-01T10:00:00Z')
      addReservation({
        memberEmail: 'a@x.com',
        status: 'waitlisted',
        createdAt: sameTime,
      })
      addReservation({
        memberEmail: 'b@x.com',
        status: 'waitlisted',
        createdAt: sameTime,
      })

      const waitlist = await repository.findWaitlistedByEventId('event-1')

      expect(waitlist.map((r) => r.memberEmail)).toEqual(['a@x.com', 'b@x.com'])
    })
  })

  it('save persiste a mudança de status', async () => {
    const reservation = addReservation({ status: 'waitlisted' })

    reservation.confirm()
    await repository.save(reservation)

    const count = (status: ReservationStatus) =>
      repository.countByEventIdAndStatus('event-1', status)

    expect(await count('confirmed')).toBe(1)
    expect(await count('waitlisted')).toBe(0)
  })
})
