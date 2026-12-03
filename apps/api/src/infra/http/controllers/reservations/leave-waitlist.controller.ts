import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common'
import { z } from 'zod'
import { LeaveWaitlistUseCase } from '@/domain/application/use-cases/reservations/leave-waitlist-use-case'
import { CustomHttpException } from '@/infra/http/exception/custom-http.exception'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { ReservationPresenter } from '@/infra/http/presenters/reservation-presenter'

const leaveWaitlistBodySchema = z.object({
  memberEmail: z
    .string()
    .trim()
    .max(254, 'O e-mail pode ter no máximo 254 caracteres')
    .email('E-mail inválido'),
})

type LeaveWaitlistBody = z.infer<typeof leaveWaitlistBodySchema>

@Controller('/events/:id/reservations/leave-waitlist')
export class LeaveWaitlistController {
  constructor(private leaveWaitlist: LeaveWaitlistUseCase) {}

  // POST e não DELETE: sair da fila é mudança de estado, o registro continua.
  // 200 porque nada é criado.
  @Post()
  @HttpCode(200)
  async handle(
    @Param('id') eventId: string,
    @Body(new ZodValidationPipe(leaveWaitlistBodySchema))
    body: LeaveWaitlistBody,
  ) {
    const result = await this.leaveWaitlist.execute({
      eventId,
      memberEmail: body.memberEmail,
    })

    if (result.isLeft()) {
      throw new CustomHttpException(result.value)
    }

    return {
      success: true,
      data: ReservationPresenter.toHTTP(result.value.reservation),
    }
  }
}
