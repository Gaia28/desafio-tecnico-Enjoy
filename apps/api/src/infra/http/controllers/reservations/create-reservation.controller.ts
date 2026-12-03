import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common'
import { z } from 'zod'
import { CreateReservationUseCase } from '@/domain/application/use-cases/reservations/create-reservation-use-case'
import { CustomHttpException } from '@/infra/http/exception/custom-http.exception'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { ReservationPresenter } from '@/infra/http/presenters/reservation-presenter'

const createReservationBodySchema = z.object({
  memberName: z
    .string()
    .trim()
    .min(2, 'Informe seu nome')
    .max(100, 'O nome pode ter no máximo 100 caracteres'),
  memberEmail: z
    .string()
    .trim()
    .max(254, 'O e-mail pode ter no máximo 254 caracteres')
    .email('E-mail inválido'),
})

type CreateReservationBody = z.infer<typeof createReservationBodySchema>

@Controller('/events/:id/reservations')
export class CreateReservationController {
  constructor(private createReservation: CreateReservationUseCase) {}

  @Post()
  @HttpCode(201)
  async handle(
    @Param('id') eventId: string,
    @Body(new ZodValidationPipe(createReservationBodySchema))
    body: CreateReservationBody,
  ) {
    const result = await this.createReservation.execute({
      eventId,
      memberName: body.memberName,
      memberEmail: body.memberEmail,
    })

    if (result.isLeft()) {
      throw new CustomHttpException(result.value)
    }

    const { reservation, position } = result.value

    return {
      success: true,
      data: ReservationPresenter.toHTTP(reservation, position),
    }
  }
}
