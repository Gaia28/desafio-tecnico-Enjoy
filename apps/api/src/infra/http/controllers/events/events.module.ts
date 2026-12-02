import { Module } from '@nestjs/common'
import { ListEventsUseCase } from '@/domain/application/use-cases/events/list-events-use-case'
import { GetEventUseCase } from '@/domain/application/use-cases/events/get-event-use-case'
import { ListEventsController } from './list-events.controller'
import { GetEventController } from './get-event.controller'

@Module({
  controllers: [ListEventsController, GetEventController],
  providers: [ListEventsUseCase, GetEventUseCase],
})
export class EventsModule {}
