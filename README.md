# Desafio Júnior — Member Hub

Bem-vindo! Este repositório é uma versão pequena do **Member Hub**, a plataforma
interna da Enjoy para a comunidade de membros. Aqui ficou só a parte de
**eventos**: listar, ver o detalhe e reservar vaga.

O código segue o mesmo padrão de arquitetura do sistema real. O seu trabalho é
planejar e entregar uma funcionalidade nova de ponta a ponta — API, front e
testes — e explicar o caminho que você seguiu.

**Prazo:** 2 dias corridos a partir do recebimento.

---

## Como rodar

Requisitos: **Node 22+** e **pnpm 10+** (`npm i -g pnpm`).

```bash
pnpm run install:all   # instala API e front

pnpm run dev:api       # API em http://localhost:3340
pnpm run dev:web       # front em http://localhost:3000 (em outro terminal)

pnpm run test:api      # testes da API
```

Não há banco de dados: os eventos e reservas ficam em memória e são carregados
de `apps/api/src/infra/database/in-memory/seed.ts`. Reiniciar a API volta tudo
para o estado inicial.

Endpoints que já existem:

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/events?search=` | Lista eventos, com busca opcional pelo nome |
| GET | `/events/:id` | Detalhe de um evento |
| POST | `/events/:id/reservations` | Reserva uma vaga (`{ memberName, memberEmail }`) |

Toda resposta usa o envelope `{ success, data, error }`.

---

## Arquitetura

### API (`apps/api`) — NestJS, Clean Architecture

```
src/
├── core/                         # Either, Entity, UniqueEntityID, UseCaseError
├── domain/
│   ├── enterprise/entities/      # Entidades de domínio (Event, Reservation)
│   └── application/
│       ├── repositories/         # Interfaces (classes abstratas) dos repositórios
│       └── use-cases/            # Regras de negócio + testes em __tests__/
└── infra/
    ├── database/                 # Implementação dos repositórios (aqui: em memória)
    ├── filters/                  # Tratamento global de erros
    └── http/
        ├── controllers/          # Rotas, validação com Zod
        ├── presenters/           # Formato da resposta (toHTTP)
        └── pipes/                # ZodValidationPipe
```

Fluxo de uma requisição:

```
Request → Controller (valida com Zod) → UseCase (retorna Either) → Repository → Presenter → Response
```

Convenções:

- Casos de uso **não lançam exceção**: retornam `left(new UseCaseError(...))` no
  erro e `right({ ... })` no sucesso. O controller converte o `left` em resposta HTTP.
- Validação de entrada fica no **controller** (Zod), nunca na entidade.
- Arquivos em kebab-case, classes em PascalCase. Na API, sem ponto e vírgula.

### Front (`apps/web`) — Next.js (App Router), React, Tailwind

```
src/
├── app/                  # Rotas (/eventos e /eventos/[id])
├── features/events/      # Tudo da funcionalidade de eventos
│   ├── components/
│   ├── hooks/            # Estado e chamadas (useEvents, useEvent...)
│   ├── services/         # Funções que chamam a API
│   └── types/
├── services/             # api-client.ts e endpoints.ts
└── lib/                  # Utilitários e formatação
```

---

## Sua tarefa: cancelamento e lista de espera

Hoje, quando um evento lota, o membro simplesmente não consegue mais reservar —
e quando alguém desiste, a vaga fica vazia. A Enjoy quer aproveitar essas vagas.

### Regras de negócio

1. **Cancelar reserva.** O membro pode cancelar a própria reserva. Como o
   projeto não tem login, ele se identifica pelo e-mail usado na reserva.
2. **Lista de espera.** Se o evento estiver lotado, quem tentar reservar entra
   na lista de espera. A resposta precisa deixar claro se a pessoa ganhou a vaga
   ou entrou na fila.
3. **Promoção automática.** Quando uma reserva é cancelada, o primeiro da fila
   (ordem de chegada) ganha a vaga automaticamente.
4. **Sair da fila.** Quem está na lista de espera pode sair dela.
5. **Sem duplicidade.** Um e-mail não pode ter duas reservas, nem estar na fila
   e ter reserva ao mesmo tempo, no mesmo evento.
6. **Contagem certa.** As vagas disponíveis consideram só as reservas
   confirmadas — quem está na fila não ocupa vaga.

### Na tela de detalhe do evento

- Mostrar quantas pessoas estão na lista de espera.
- Depois de reservar ou entrar na fila, mostrar o resultado: reserva confirmada
  ou "Você é o 3º da fila".
- Permitir que o membro informe o e-mail para ver a situação dele no evento e
  cancelar a reserva ou sair da fila.

### Testes

Testes dos casos de uso são **obrigatórios** e fazem parte da avaliação. Use os
testes existentes em `__tests__/` como modelo.

### Código existente

Se encontrar problemas no código que já existe, corrija e registre no seu
documento de planejamento.

---

## Entregáveis

1. **O seu repositório** com a implementação. Crie a partir deste (botão
   **Use this template** no GitHub), público ou privado com acesso para nós.
   Prefira commits pequenos, com mensagens que expliquem o que mudou.
2. **O documento de planejamento**, preenchendo
   [`docs/PLANEJAMENTO.md`](docs/PLANEJAMENTO.md). Escreva as partes de
   modelagem e regras **antes** de codar; depois complete com o que mudou no
   caminho. Ali você explica o caminho que seguiu e por quê.

Depois da entrega, marcamos uma **conversa de 45 minutos** em que você mostra o
que fez e defende suas decisões.

**Sobre IA:** pode usar o que quiser para pesquisar e escrever código. Na
conversa vamos perguntar sobre cada decisão, então entregue só o que você
entende e consegue explicar.

**O que avaliamos:** se as regras funcionam, inclusive nos casos de borda; a
qualidade dos testes; se você seguiu o padrão do projeto; a clareza do
planejamento e das escolhas que fez; e a atenção ao código que já existia.
Fazer menos e bem feito vale mais do que fazer muito.
