import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Event } from '@/domain/enterprise/entities/event'
import { Reservation } from '@/domain/enterprise/entities/reservation'

// Dados de exemplo carregados quando a API sobe. Tudo vive em memória:
// reiniciar a API volta para este estado.
const EVENTS = [
  {
    id: 'imersao-de-vendas',
    title: 'Imersão de Vendas',
    description: 'Um dia inteiro sobre prospecção, negociação e fechamento.',
    city: 'Vila Velha',
    location: 'Sede Enjoy — Praia da Costa',
    eventDate: '2026-12-05',
    startTime: '19:00',
    capacity: 50,
    reserved: 49,
  },
  {
    id: 'cafe-com-negocios-vila-velha',
    title: 'Café com Negócios',
    description: 'Café da manhã para apresentar seu negócio aos membros.',
    city: 'Vila Velha',
    location: 'Sede Enjoy — Praia da Costa',
    eventDate: '2026-12-10',
    startTime: '08:00',
    capacity: 40,
    reserved: 12,
  },
  {
    id: 'noite-de-networking-sao-paulo',
    title: 'Noite de Networking',
    description: 'Encontro aberto entre membros da comunidade em São Paulo.',
    city: 'São Paulo',
    location: 'Espaço Enjoy — Vila Olímpia',
    eventDate: '2026-12-12',
    startTime: '19:30',
    capacity: 120,
    reserved: 87,
  },
  {
    id: 'workshop-ia-para-pmes',
    title: 'Workshop: IA para PMEs',
    description: 'Como pequenas empresas estão usando IA no dia a dia.',
    city: 'Vila Velha',
    location: 'Sede Enjoy — Praia da Costa',
    eventDate: '2026-12-17',
    startTime: '14:00',
    capacity: 30,
    reserved: 30,
  },
  {
    id: 'encontro-de-nucleos-belo-horizonte',
    title: 'Encontro de Núcleos',
    description: 'Os núcleos de BH apresentam os resultados do ano.',
    city: 'Belo Horizonte',
    location: 'Espaço Enjoy — Savassi',
    eventDate: '2027-01-14',
    startTime: '18:00',
    capacity: 60,
    reserved: 20,
  },
  {
    id: 'painel-de-investidores-sao-paulo',
    title: 'Painel de Investidores',
    description: 'Investidores-anjo contam o que olham antes de investir.',
    city: 'São Paulo',
    location: 'Espaço Enjoy — Faria Lima',
    eventDate: '2027-01-21',
    startTime: '19:00',
    capacity: 80,
    reserved: 45,
  },
  {
    id: 'cafe-com-negocios-manaus',
    title: 'Café com Negócios',
    description: 'Café da manhã para apresentar seu negócio aos membros.',
    city: 'Manaus',
    location: 'Espaço Enjoy — Adrianópolis',
    eventDate: '2027-01-28',
    startTime: '08:00',
    capacity: 35,
    reserved: 5,
  },
  {
    id: 'palestra-gestao-financeira',
    title: 'Palestra: Gestão Financeira',
    description: 'Fluxo de caixa e precificação para quem está crescendo.',
    city: 'Vila Velha',
    location: 'Sede Enjoy — Praia da Costa',
    eventDate: '2027-02-04',
    startTime: '19:00',
    capacity: 100,
    reserved: 33,
  },
  {
    id: 'happy-hour-belo-horizonte',
    title: 'Happy Hour da Comunidade',
    description: 'Fim de tarde para conhecer os membros de BH.',
    city: 'Belo Horizonte',
    location: 'Espaço Enjoy — Savassi',
    eventDate: '2027-02-11',
    startTime: '18:30',
    capacity: 70,
    reserved: 0,
  },
  {
    id: 'imersao-de-lideranca-sao-paulo',
    title: 'Imersão de Liderança',
    description: 'Formação de líderes para empresas em crescimento.',
    city: 'São Paulo',
    location: 'Espaço Enjoy — Faria Lima',
    eventDate: '2027-02-25',
    startTime: '09:00',
    capacity: 50,
    reserved: 10,
  },
  {
    id: 'rodada-de-negocios-manaus',
    title: 'Rodada de Negócios',
    description: 'Reuniões rápidas entre membros que compram e vendem.',
    city: 'Manaus',
    location: 'Espaço Enjoy — Adrianópolis',
    eventDate: '2027-03-04',
    startTime: '14:00',
    capacity: 40,
    reserved: 0,
  },
  {
    id: 'jantar-de-socios-vila-velha',
    title: 'Jantar de Sócios',
    description: 'Jantar fechado para sócios da comunidade.',
    city: 'Vila Velha',
    location: 'Restaurante parceiro — Praia da Costa',
    eventDate: '2027-03-12',
    startTime: '20:00',
    capacity: 24,
    reserved: 18,
  },
]

export function seedEvents(): Event[] {
  return EVENTS.map(({ id, reserved: _reserved, eventDate, ...props }) =>
    Event.create(
      { ...props, eventDate: new Date(eventDate) },
      new UniqueEntityID(id),
    ),
  )
}

export function seedReservations(): Reservation[] {
  return EVENTS.flatMap(({ id, reserved }) =>
    Array.from({ length: reserved }, (_, index) =>
      Reservation.create({
        eventId: id,
        memberName: `Membro ${index + 1}`,
        memberEmail: `membro${index + 1}@exemplo.com`,
      }),
    ),
  )
}
