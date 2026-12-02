import { Global, Module } from '@nestjs/common'
import { EventsRepository } from '@/domain/application/repositories/events-repository'
import { ReservationsRepository } from '@/domain/application/repositories/reservations-repository'
import { InMemoryEventsRepository } from './in-memory/in-memory-events-repository'
import { InMemoryReservationsRepository } from './in-memory/in-memory-reservations-repository'
import { seedEvents, seedReservations } from './in-memory/seed'

// No Member Hub real os repositórios são implementados com Prisma + PostgreSQL.
// Aqui usamos implementações em memória para o projeto rodar sem banco.
@Global()
@Module({
  providers: [
    {
      provide: EventsRepository,
      useFactory: () => {
        const repository = new InMemoryEventsRepository()
        repository.items.push(...seedEvents())
        return repository
      },
    },
    {
      provide: ReservationsRepository,
      useFactory: () => {
        const repository = new InMemoryReservationsRepository()
        repository.items.push(...seedReservations())
        return repository
      },
    },
  ],
  exports: [EventsRepository, ReservationsRepository],
})
export class DatabaseModule {}
