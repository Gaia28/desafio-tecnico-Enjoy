import { Controller, Get, HttpCode, Param } from '@nestjs/common'
import { GetEventUseCase } from '@/domain/application/use-cases/events/get-event-use-case'
import { CustomHttpException } from '@/infra/http/exception/custom-http.exception'
import { EventPresenter } from '@/infra/http/presenters/event-presenter'

@Controller('/events')
export class GetEventController {
  constructor(private getEvent: GetEventUseCase) {}

  @Get(':id')
  @HttpCode(200)
  async handle(@Param('id') id: string) {
    const result = await this.getEvent.execute({ eventId: id })

    if (result.isLeft()) {
      throw new CustomHttpException(result.value)
    }

    const { event, reservedCount } = result.value

    return {
      success: true,
      data: EventPresenter.toHTTP(event, reservedCount),
    }
  }
}
