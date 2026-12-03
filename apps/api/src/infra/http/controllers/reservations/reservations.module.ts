import { Module } from '@nestjs/common'
import { CreateReservationUseCase } from '@/domain/application/use-cases/reservations/create-reservation-use-case'
import { CancelReservationUseCase } from '@/domain/application/use-cases/reservations/cancel-reservation-use-case'
import { CreateReservationController } from './create-reservation.controller'
import { CancelReservationController } from './cancel-reservation.controller'

@Module({
  controllers: [CreateReservationController, CancelReservationController],
  providers: [CreateReservationUseCase, CancelReservationUseCase],
})
export class ReservationsModule {}
