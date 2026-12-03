import { Module } from '@nestjs/common'
import { CreateReservationUseCase } from '@/domain/application/use-cases/reservations/create-reservation-use-case'
import { CancelReservationUseCase } from '@/domain/application/use-cases/reservations/cancel-reservation-use-case'
import { LeaveWaitlistUseCase } from '@/domain/application/use-cases/reservations/leave-waitlist-use-case'
import { CreateReservationController } from './create-reservation.controller'
import { CancelReservationController } from './cancel-reservation.controller'
import { LeaveWaitlistController } from './leave-waitlist.controller'

@Module({
  controllers: [
    CreateReservationController,
    CancelReservationController,
    LeaveWaitlistController,
  ],
  providers: [
    CreateReservationUseCase,
    CancelReservationUseCase,
    LeaveWaitlistUseCase,
  ],
})
export class ReservationsModule {}
