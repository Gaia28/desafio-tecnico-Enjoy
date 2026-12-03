import { describe, it, expect } from 'vitest'
import { Reservation, ReservationStatus } from '../reservation'

function makeReservation(status?: ReservationStatus) {
  return Reservation.create({
    eventId: 'event-1',
    memberName: 'Ana',
    memberEmail: 'ana@exemplo.com',
    status,
  })
}

describe('Reservation', () => {
  it('é criada como confirmada quando o status não é informado', () => {
    const reservation = makeReservation()

    expect(reservation.status).toBe('confirmed')
    expect(reservation.isActive).toBe(true)
  })

  it('considera ativos só os registros confirmados ou na fila', () => {
    expect(makeReservation('confirmed').isActive).toBe(true)
    expect(makeReservation('waitlisted').isActive).toBe(true)
    expect(makeReservation('cancelled').isActive).toBe(false)
  })

  describe('confirm', () => {
    it('confirma quem está na fila', () => {
      const reservation = makeReservation('waitlisted')

      reservation.confirm()

      expect(reservation.status).toBe('confirmed')
    })

    it.each<ReservationStatus>(['confirmed', 'cancelled'])(
      'não confirma um registro %s',
      (status) => {
        const reservation = makeReservation(status)

        expect(() => reservation.confirm()).toThrow()
        expect(reservation.status).toBe(status)
      },
    )
  })

  describe('cancel', () => {
    it.each<ReservationStatus>(['confirmed', 'waitlisted'])(
      'cancela um registro %s',
      (status) => {
        const reservation = makeReservation(status)

        reservation.cancel()

        expect(reservation.status).toBe('cancelled')
        expect(reservation.isActive).toBe(false)
      },
    )

    it('não cancela um registro já cancelado', () => {
      const reservation = makeReservation('cancelled')

      expect(() => reservation.cancel()).toThrow()
    })
  })
})
