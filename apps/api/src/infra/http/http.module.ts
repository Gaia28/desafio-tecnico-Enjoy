import { Module } from '@nestjs/common'
import { EventsModule } from './controllers/events/events.module'
import { ReservationsModule } from './controllers/reservations/reservations.module'

@Module({
  imports: [EventsModule, ReservationsModule],
})
export class HttpModule {}
