import { Controller, Get, HttpCode, Param, Query } from '@nestjs/common'
import { z } from 'zod'
import { GetReservationStatusUseCase } from '@/domain/application/use-cases/reservations/get-reservation-status-use-case'
import { CustomHttpException } from '@/infra/http/exception/custom-http.exception'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'

const getReservationStatusQuerySchema = z.object({
  email: z
    .string()
    .trim()
    .max(254, 'O e-mail pode ter no máximo 254 caracteres')
    .email('E-mail inválido'),
})

type GetReservationStatusQuery = z.infer<
  typeof getReservationStatusQuerySchema
>

@Controller('/events/:id/reservations/status')
export class GetReservationStatusController {
  constructor(private getReservationStatus: GetReservationStatusUseCase) {}

  @Get()
  @HttpCode(200)
  async handle(
    @Param('id') eventId: string,
    @Query(new ZodValidationPipe(getReservationStatusQuerySchema))
    query: GetReservationStatusQuery,
  ) {
    const result = await this.getReservationStatus.execute({
      eventId,
      memberEmail: query.email,
    })

    if (result.isLeft()) {
      throw new CustomHttpException(result.value)
    }

    return {
      success: true,
      data: result.value,
    }
  }
}
