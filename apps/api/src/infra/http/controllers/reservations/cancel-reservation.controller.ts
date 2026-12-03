import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common'
import { z } from 'zod'
import { CancelReservationUseCase } from '@/domain/application/use-cases/reservations/cancel-reservation-use-case'
import { CustomHttpException } from '@/infra/http/exception/custom-http.exception'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { ReservationPresenter } from '@/infra/http/presenters/reservation-presenter'

const cancelReservationBodySchema = z.object({
  memberEmail: z
    .string()
    .trim()
    .max(254, 'O e-mail pode ter no máximo 254 caracteres')
    .email('E-mail inválido'),
})

type CancelReservationBody = z.infer<typeof cancelReservationBodySchema>

@Controller('/events/:id/reservations/cancel')
export class CancelReservationController {
  constructor(private cancelReservation: CancelReservationUseCase) {}

  // POST e não DELETE: cancelar é mudança de estado, o registro continua.
  // 200 porque nada é criado.
  @Post()
  @HttpCode(200)
  async handle(
    @Param('id') eventId: string,
    @Body(new ZodValidationPipe(cancelReservationBodySchema))
    body: CancelReservationBody,
  ) {
    const result = await this.cancelReservation.execute({
      eventId,
      memberEmail: body.memberEmail,
    })

    if (result.isLeft()) {
      throw new CustomHttpException(result.value)
    }

    // Não revela quem foi promovido: seria expor o dado de outro membro.
    return {
      success: true,
      data: ReservationPresenter.toHTTP(result.value.reservation),
    }
  }
}
