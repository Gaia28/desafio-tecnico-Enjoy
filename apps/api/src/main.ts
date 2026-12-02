import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { AllExceptionsFilter } from './infra/filters/all-exceptions.filter'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
  })
  app.useGlobalFilters(new AllExceptionsFilter())

  const port = Number(process.env.PORT ?? 3340)
  await app.listen(port)
  console.log(`API rodando em http://localhost:${port}`)
}
bootstrap()
