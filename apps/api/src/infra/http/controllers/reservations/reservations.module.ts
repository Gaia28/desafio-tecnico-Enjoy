import { Module } from '@nestjs/common'
import { CreateReservationUseCase } from '@/domain/application/use-cases/reservations/create-reservation-use-case'
import { CreateReservationController } from './create-reservation.controller'

@Module({
  controllers: [CreateReservationController],
  providers: [CreateReservationUseCase],
})
export class ReservationsModule {}
