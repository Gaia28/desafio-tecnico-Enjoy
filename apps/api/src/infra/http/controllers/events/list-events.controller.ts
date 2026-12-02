import { Controller, Get, HttpCode, Query } from '@nestjs/common'
import { z } from 'zod'
import { ListEventsUseCase } from '@/domain/application/use-cases/events/list-events-use-case'
import { CustomHttpException } from '@/infra/http/exception/custom-http.exception'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { EventPresenter } from '@/infra/http/presenters/event-presenter'

const listEventsQuerySchema = z.object({
  search: z.string().trim().optional(),
})

type ListEventsQuery = z.infer<typeof listEventsQuerySchema>

@Controller('/events')
export class ListEventsController {
  constructor(private listEvents: ListEventsUseCase) {}

  @Get()
  @HttpCode(200)
  async handle(
    @Query(new ZodValidationPipe(listEventsQuerySchema)) query: ListEventsQuery,
  ) {
    const result = await this.listEvents.execute({ search: query.search })

    if (result.isLeft()) {
      throw new CustomHttpException(result.value)
    }

    return {
      success: true,
      data: result.value.events.map(({ event, reservedCount }) =>
        EventPresenter.toHTTP(event, reservedCount),
      ),
    }
  }
}
