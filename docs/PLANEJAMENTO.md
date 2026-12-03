# Planejamento — Cancelamento e lista de espera

> Preencha as seções 1 a 4 **antes** de começar a codar. As demais, ao longo e
> ao final do trabalho. Seja direto: tópicos curtos valem mais que texto longo.

## 1. Como entendi o problema

<!-- Em poucas linhas: o que precisa ser construído e por quê. -->

Hoje, quando um evento lota, o membro só recebe "esgotado" e não tem o que
fazer. E quem desiste não tem como cancelar, então a vaga fica parada até o dia
do evento. A Enjoy quer aproveitar essas vagas: quem quer ir espera na fila, e
quem desiste libera a vaga para o próximo, sem ninguém intervir.

**O que precisa ser construído:**

- **Cancelar reserva:** o membro se identifica pelo e-mail usado na reserva
  (não há login) e libera a vaga.
- **Lista de espera:** com o evento lotado, a reserva não é recusada. A pessoa
  entra na fila, e a resposta diz se ela ganhou a vaga ou em que posição ficou.
- **Promoção automática:** ao cancelar, o primeiro da fila (ordem de chegada)
  ganha a vaga.
- **Sair da fila:** quem está esperando pode desistir.
- **Integridade:** cada e-mail tem no máximo um registro ativo por evento
  (reserva **ou** fila), e as vagas disponíveis contam só reservas confirmadas.
- **Tela de detalhe:** quantas pessoas estão na fila, o resultado da reserva
  ("Reserva confirmada" ou "Você é o 3º da fila") e a consulta da situação pelo
  e-mail, com a opção de cancelar ou sair da fila.


## 2. Modelagem

<!-- Entidades, campos novos e estados (ex.: os estados de uma reserva).
     Por que modelou assim? -->

**Entidade `Reservation`: campo novo `status`**

```ts
type ReservationStatus = 'confirmed' | 'waitlisted' | 'cancelled'
```

- Reserva e lugar na fila são o **mesmo registro**, em estados diferentes. Não
  existe uma entidade separada para a fila.
- **Registro ativo** = `confirmed` ou `waitlisted`. Um e-mail tem no máximo um
  registro ativo por evento.
- No `Reservation.create`, `status` é opcional e o padrão é `confirmed`. Esse
  era o comportamento implícito até agora: toda reserva era confirmada. Assim o
  seed e os testes existentes continuam válidos.
- `createdAt` define a ordem de chegada na fila.
- `Event` contém a capacidade e o cálculo das contagens de vagas.

**Estados e transições**

```
              há vaga
  (novo) ───────────────▶ confirmed ──── cancelar ────▶ cancelled
     │                        ▲                             ▲
     │ lotado                 │ promoção                    │
     ▼                        │                             │
  waitlisted ─────────────────┘                             │
     │                                                      │
     └──────────────────── sair da fila ────────────────────┘
```

- `cancelled` é final. Reservar de novo cria um registro novo.
- As transições ficam em métodos da entidade, `cancel()` e `confirm()`. 

**O que é calculado, e não guardado**

| Dado | Como calcula |
| --- | --- |
| Vagas ocupadas (`reservedCount`) | Quantidade de `confirmed` do evento |
| Vagas disponíveis | `capacity − reservedCount` |
| Tamanho da fila (`waitlistCount`) | Quantidade de `waitlisted` do evento |
| Posição na fila | Índice + 1 na lista de `waitlisted` ordenada por `createdAt` |

A posição não é guardada porque mudaria a cada saída ou promoção, e seria
preciso renumerar a fila inteira, com risco de ficar inconsistente.

**Repositório (`ReservationsRepository`)**

| Método | Situação | Para quê |
| --- | --- | --- |
| `countByEventIdAndStatus(eventId, status)` | Substitui `countByEventId` | Contar vagas confirmadas e a fila |
| `findActiveByEventIdAndEmail(eventId, email)` | Substitui `findByEventIdAndEmail` | Duplicidade, cancelar, sair da fila e consultar. Ignora status `cancelled` |
| `findWaitlistedByEventId(eventId)` | Novo | Fila ordenada por `createdAt`: o primeiro é o próximo a ser promovido, e a posição vem do índice |
| `save(reservation)` | Novo | Persistir a mudança de status. Em memória é o mesmo objeto, mas com um banco real o contrato precisa existir |
| `create(reservation)` | Sem mudança | — |

**Casos de uso** (`domain/application/use-cases/reservations`)

| Caso de uso | Situação |
| --- | --- |
| `CreateReservationUseCase` | Alterado: lotado vira `waitlisted` em vez de erro |
| `CancelReservationUseCase` | Novo: cancela e promove a fila |
| `LeaveWaitlistUseCase` | Novo | garante que o membro possa sair da fila e liberar a posição
| `GetReservationStatusUseCase` | Novo | retorna o status da reserva do membro
| `GetEventUseCase` / `ListEventsUseCase` | Alterados: contam só confirmadas e devolvem `waitlistCount` |

A promoção fica dentro do `CancelReservationUseCase`, num método privado, porque
cancelar uma reserva confirmada é o único momento em que uma vaga é liberada.
Um serviço de domínio separado só valeria a pena se outra operação também
liberasse vaga (por exemplo, aumentar a capacidade).

## 3. Endpoints

<!-- Método, rota, corpo e resposta de cada endpoint novo ou alterado. -->

Todas as respostas continuam no envelope `{ success, data, error }`. Os erros
de cada endpoint estão na seção 4.

| Método | Rota | Corpo | Resposta (`data`) |
| --- | --- | --- | --- |
| GET | `/events?search=` *(alterado)* | — | 200, lista de eventos com `waitlistCount`. `reservedCount` e `availableSeats` passam a contar só confirmadas |
| GET | `/events/:id` *(alterado)* | — | 200, o evento com os mesmos campos acima |
| POST | `/events/:id/reservations` *(alterado)* | `{ memberName, memberEmail }` | 201, reserva com `status` (`confirmed` ou `waitlisted`) e `position` (`null` se confirmada) |
| POST | `/events/:id/reservations/cancel` *(novo)* | `{ memberEmail }` | 200, a reserva com `status: 'cancelled'` |
| POST | `/events/:id/reservations/leave-waitlist` *(novo)* | `{ memberEmail }` | 200, o registro com `status: 'cancelled'` |
| GET | `/events/:id/reservations/status?email=` *(novo)* | — | 200, `{ status, position }`, com `status` `confirmed`, `waitlisted` ou `none` |

**Exemplos**

```jsonc
// POST /events/:id/reservations com vaga
{ "id": "…", "eventId": "…", "memberName": "Ana", "memberEmail": "ana@exemplo.com",
  "createdAt": "…", "status": "confirmed", "position": null }

// POST /events/:id/reservations com o evento lotado
{ "id": "…", "eventId": "…", "memberName": "Ana", "memberEmail": "ana@exemplo.com",
  "createdAt": "…", "status": "waitlisted", "position": 3 }

// GET /events/:id/reservations/status?email=bia@exemplo.com
{ "status": "none", "position": null }
```

**Decisões**

- **Cancelar e sair da fila são `POST` em sub-rotas, não `DELETE`.** Cancelar
  é uma mudança de estado (o registro continua, como `cancelled`), não uma
  exclusão. E `DELETE` com corpo não é tratado de forma confiável por todos os
  clientes e proxies.
- **Dois endpoints em vez de um "cancelar" genérico.** Cada ação diz o que a
  pessoa quer fazer. Se ela chamar a ação errada para a situação dela, recebe um
  erro explicando onde está, em vez de uma ação que não pediu.
- **Reservar devolve 201 nos dois casos.** Tanto a reserva confirmada quanto o
  lugar na fila são um registro criado. Quem diz o resultado é o `status`, não o
  código HTTP.
- **Cancelar não revela quem foi promovido.** Seria expor o dado de outro
  membro.
- **Consulta com e-mail na URL.** Sem login, o e-mail não é um segredo. Fica
  registrado como limitação: o certo seria autenticação.

## 4. Regras e casos de borda

<!-- Liste os casos que você identificou e o que o sistema faz em cada um. -->

Convenção: todo erro de regra é `left(UseCaseError)` com o status HTTP; todo
resultado esperado (inclusive "entrou na fila" e "não tem reserva") é `right`.
Dados de entrada inválidos (e-mail mal formatado, nome curto) são barrados com
**400** pelo Zod no controller, antes de chegar ao caso de uso.

**Regras gerais**

- O e-mail é normalizado (`trim` + minúsculas) em **todas** as operações, não só
  ao reservar. `Ana@X.com ` e `ana@x.com` são a mesma pessoa.
- Vagas disponíveis = capacidade − reservas **confirmadas**. Quem está na fila
  ou cancelou não conta. O número nunca fica negativo.
- A posição na fila é calculada, não guardada: quantos `waitlisted` chegaram
  antes (pelo `createdAt`) + 1. Quando alguém sai da fila ou é promovido, os de
  trás sobem sozinhos.
- Em caso de empate no `createdAt`, vale a ordem de inserção.
- Promoção por regra fixa: **enquanto houver vaga livre e gente na fila,
  promove o primeiro**.

**Reservar** (`POST /events/:id/reservations`)

| Situação | O que acontece |
| --- | --- |
| Evento não existe | `left` 404 "Evento não encontrado" |
| Há vaga (confirmadas < capacidade) | `right`, `status: confirmed`, 201 |
| Ocupa a última vaga (ex.: 49 de 50) | Confirmada. A próxima pessoa vai para a fila (corrige o off-by-one do código original) |
| Evento lotado | `right`, `status: waitlisted` e `position`, 201. Não é erro |
| E-mail já tem reserva confirmada | `left` 409 "Você já tem uma reserva neste evento" |
| E-mail já está na fila | `left` 409 "Você já está na lista de espera deste evento" |
| E-mail já reservou e cancelou | Permitido: cria um registro novo. Se o evento estiver lotado, vai para o **fim** da fila |

**Cancelar reserva**

| Situação | O que acontece |
| --- | --- |
| Evento não existe | `left` 404 |
| Reserva confirmada, fila vazia | Reserva vira `cancelled`, a vaga fica livre, `right` |
| Reserva confirmada, com fila | Reserva vira `cancelled` e o 1º da fila vira `confirmed`. Os demais sobem uma posição |
| E-mail está só na fila | `left` 404 "Você não tem reserva confirmada; você está na lista de espera". Não sai da fila sem pedir |
| Nenhum registro ativo (nunca reservou ou já cancelou) | `left` 404 "Nenhuma reserva encontrada" |

**Sair da fila**

| Situação | O que acontece |
| --- | --- |
| Evento não existe | `left` 404 |
| E-mail está na fila | Vira `cancelled`, `right`. Ninguém é promovido (não liberou vaga); os de trás sobem |
| E-mail tem reserva confirmada | `left` 404 "Você não está na lista de espera; você tem uma reserva confirmada". Não cancela sem pedir |
| Nenhum registro ativo | `left` 404 "Você não está na lista de espera deste evento" |

**Consultar situação** (`GET /events/:id/reservations/status?email=`)

| Situação | O que acontece |
| --- | --- |
| Evento não existe | `left` 404 |
| Reserva confirmada | `right` `{ status: 'confirmed' }` |
| Na fila | `right` `{ status: 'waitlisted', position }` |
| Nenhum registro ativo | `right` `{ status: 'none' }`, 200. Não ter reserva é uma resposta válida, não um erro |

**Conhecido e não tratado agora**

- Concorrência: entre verificar as vagas e gravar há `await`s, então duas
  requisições simultâneas podem passar juntas pela verificação. Com dados em
  memória e uma só instância o risco é baixo. Em produção, ver a pergunta 10a.
- Cancelar ou entrar na fila depois que o evento já aconteceu: fora do escopo
  (seção 9).

## 5. Alternativas que considerei

<!-- Pelo menos uma decisão em que você pesou duas opções:
     o que considerou, o que escolheu e por quê. -->

**Fila dentro da `Reservation` × entidade `WaitlistEntry` separada**

| | `status` na `Reservation` | Entidade `WaitlistEntry` |
| --- | --- | --- |
| Duplicidade (regra "reserva **ou** fila") | Uma busca por registro ativo | Checar em dois repositórios |
| Promoção | Trocar um campo (`waitlisted` → `confirmed`) | Apagar de um lado e criar do outro |
| Dados | Sem repetição | Repete nome, e-mail e evento |
| Fila explícita no modelo | Não, é um estado | Sim |

Escolhi o `status` porque hoje fila e reserva têm exatamente os mesmos dados.
A entidade separada passaria a valer a pena se a fila ganhasse dados próprios
(prioridade, prazo para aceitar a vaga).

**Cancelamento soft (escolhido) × apagar o registro**

- Soft guarda o histórico (quem desistiu e quando) e trata a reserva como algo
  com ciclo de vida.
- Custo: toda busca por e-mail precisa ignorar os `cancelled`, senão quem
  cancelou nunca mais reservaria. Por isso o repositório tem
  `findActiveByEventIdAndEmail`.

**Posição calculada (escolhida) × posição guardada**

- Guardada, cada saída ou promoção obrigaria a renumerar a fila inteira, com
  risco de ficar inconsistente.
- Calculada, custa uma consulta a cada leitura. Num banco, isso se resolve com
  um `COUNT` indexado

## 6. O caminho que segui

<!-- Em que ordem você fez as coisas, onde travou e como resolveu,
     o que mudou em relação ao plano inicial. -->

1. **Análise do Repositório** Utilizei Inteligência artificial para me ajudar a analisar o repositório, arquitetura e padrões no projeto.
2. **Análise e correção de problemas encontrados** Após a análise do repositório, foram encontrados alguns problemas sendo o principal teReservationUseCase. O problema encontrado permitia que a api aceitasse N+1 incrições no evento.23
3. **Base do domínio sem mudar comportamento:** `status` na entidade e o
   repositório novo. Como toda reserva já era confirmada, a suíte antiga passou
   sem alteração, e isso provou que a base não quebrou nada.
4. **`waitlistCount` nos eventos**, num passo próprio, por mudar a resposta da
   API.
5. **Um caso de uso por vez, com testes:** reservar com fila → cancelar com
   promoção → sair da fila → consultar a situação. Depois de cada um, testei
   na API rodando com `curl`.
6. **Front:** criação do formulário com
   fila, e o card de consulta/cancelamento.

**Onde travei e como resolvi**

- **O teste "409 quando lotado" quebrou ao implementar a fila.** Era esperado:
  ele garantia o comportamento que a feature troca. Reescrevi o teste para a
  regra nova em vez de apagá-lo.
- **Ordem cancelar → contar vagas.** Se a contagem viesse antes de gravar o
  cancelamento, ninguém seria promovido. Para garantir que o teste protege
  isso, inverti a ordem no código de propósito: o teste falhou. Depois
  restaurei a ordem.
- **Dados sumindo nos testes manuais.** Com `start:dev`, a API reinicia ao
  salvar código e os dados em memória voltam ao seed. Passei a montar o
  cenário de novo a cada teste.

**O que mudou em relação ao plano**

- O problema #4 (mensagem antiga de sucesso) ia ser corrigido junto com a
  reescrita do formulário. Fiz num commit próprio, antes, pelo mesmo motivo do
  off-by-one.
- Quando a posição passou a ser usada em dois casos de uso (reservar e
  consultar), extraí a regra para `getWaitlistPosition`, para existir uma
  definição só.
- No front: o texto da posição ficou neutro ("Você entrou na lista de espera,
  na posição 3"), e não "Você é o 3º", que assume o gênero de quem lê. Também
  entrou uma confirmação (`window.confirm`) antes de cancelar.

## 7. Como testei

<!-- Quais testes escreveu e o que cada um garante. Testes manuais também contam. -->

**Testes automatizados (API):** 54 testes, todos de caso de uso ou de domínio,
com o repositório em memória (padrão do projeto, sem mock).

| Arquivo | Testes | O que garante |
| --- | --- | --- |
| `entity.spec.ts` | 3 | `equals` compara o valor do id, não a instância |
| `reservation.spec.ts` | 8 | Status padrão `confirmed`, `isActive`, transições válidas e inválidas |
| `in-memory-reservations-repository.spec.ts` | 7 | Contagem por status, registro ativo ignora cancelado, fila por `createdAt` (empate mantém a ordem de inserção), `save` |
| `list-events` / `get-event` | 4 / 2 | Vagas contam só confirmadas, `waitlistCount`, 404 |
| `create-reservation` | 11 | Última vaga confirma, lotado vai para a fila com posição, ordem de chegada, duplicidade com mensagem certa, cancelado reserva de novo e vai para o fim da fila |
| `cancel-reservation` | 8 | Promove o primeiro por `createdAt`, não tira da fila quem só está na fila, 404s, e-mail normalizado, outro evento intacto |
| `leave-waitlist` | 5 | Sai sem promover, não cancela quem está confirmado, os de trás sobem |
| `get-reservation-status` | 6 | `confirmed`, `waitlisted` com posição, `none` sem erro, a posição sobe |

**Testes manuais da API (`curl`, com a API rodando):** o fluxo completo no
Workshop (lotado no seed). Bia e Caio entram na fila (posições 1 e 2), um
membro confirmado cancela, Bia é promovida, Caio sobe para 1º, e quem cancelou
passa a ver `none`.

**Front:** o projeto web não tem testes configurados. Verifiquei com
`typecheck` e com um roteiro manual no navegador: entrar na fila, consultar,
cancelar com promoção e sair da fila. [Completar depois do teste no navegador.]

## 8. Outras mudanças no código existente

<!-- Se mexeu em algo fora da feature, explique o quê e por quê. -->

- **Off-by-one na lotação** (`create-reservation-use-case.ts`): `>` virou `>=`.
  O evento aceitava uma reserva a mais que a capacidade.
- **Data um dia antes** (`web/lib/format.ts`): `timeZone: 'UTC'`. No Brasil, o
  evento de sábado aparecia como sexta.
- **`Entity.equals` comparava referência** (`core/entities/entity.ts`): passou
  a usar `UniqueEntityID.equals`. O `save` do repositório em memória depende
  dele.
- **Mensagem de sucesso antiga junto com um erro novo**
  (`reservation-form.tsx`): o resultado anterior agora é limpo a cada envio.
- **Campos de texto sem limite de tamanho** (schemas Zod dos controllers):
  nome com no máximo 100 caracteres e e-mail com no máximo 254. Antes, um nome
  de 5000 caracteres era aceito.
- **Ajustes ligados à feature:** `availableSeats` nunca fica negativo
  (`Math.max`). O `EventPresenter` recebe as contagens num objeto com nome, e
  não em números soltos. O repositório trocou `countByEventId` e
  `findByEventIdAndEmail` por versões que consideram o status.

## 9. O que ficou de fora

<!-- O que você faria com mais tempo. -->

- **Concorrência** verificar e gravar não são atômicos
- **Aviso por e-mail ao promovido:** 
- **Autenticação.** O e-mail é a identidade, então qualquer pessoa pode
  consultar ou cancelar a reserva de outra sabendo o e-mail. A consulta também
  revela se um e-mail está inscrito. O certo seria login, ou ao menos um link
  com token enviado por e-mail.
- **Aceitar a vaga.** Hoje o promovido é confirmado automaticamente, mesmo sem
  saber.
- **Eventos que já aconteceram:** ainda dá para entrar na fila ou cancelar.
- **Testes do front e testes HTTP** com Testing Library e supertest. Hoje
  os controllers e a validação do Zod só foram testados à mão.
- **Desempenho com banco:**

## 10. Perguntas

**a)** Neste projeto os dados ficam em memória e há uma única instância da API.
Num ambiente real, com banco de dados e duas instâncias da API, o que pode dar
errado na promoção automática da fila? Como você evitaria?

**O que pode dar errado.** Cancelar e promover são várias leituras e gravações
em sequência (contar vagas, buscar a fila, confirmar o primeiro). Com duas
instâncias, duas operações do mesmo evento podem ler o mesmo estado ao mesmo
tempo:

- Dois cancelamentos simultâneos leem o mesmo "primeiro da fila" e os dois o
  promovem. Uma das vagas fica vazia, com gente esperando.
- Uma reserva nova e uma promoção veem a mesma vaga livre e as duas a ocupam:
  o evento passa da capacidade.
- O mesmo vale para o mesmo e-mail reservando duas vezes ao mesmo tempo.

**Como eu evitaria.**

1. **Transação com trava no evento.** Cada operação que mexe nas vagas
   (reservar, cancelar + promover, sair da fila) roda numa transação que começa
   com `SELECT ... FROM events WHERE id = ? FOR UPDATE`. As operações do mesmo
   evento passam a acontecer uma de cada vez, e eventos diferentes continuam em
   paralelo. É a solução principal.
2. **Atualização condicional como segunda proteção:**
   `UPDATE reservations SET status = 'confirmed' WHERE id = ? AND status = 'waitlisted'`.
   Se nenhuma linha mudar, outra operação já promoveu essa pessoa.
3. **Restrição no banco para duplicidade:** um índice único parcial em
   `(event_id, member_email)` só para os status ativos. Mesmo com uma corrida,
   o banco recusa o segundo registro.

**b)** A Enjoy quer avisar por e-mail o membro que saiu da fila e ganhou a
vaga. Como você faria isso sem deixar o cancelamento lento, e sem que uma
falha no envio do e-mail desfaça o cancelamento?

**Enviar o e-mail depois de gravar a promoção, sem esperar o envio terminar.**

1. **Um serviço de e-mail como contrato do domínio**, igual aos repositórios:
   uma classe abstrata `NotificationService` com
   `notifyPromotion(reservation)`. A implementação de verdade (SMTP, Resend,
   SES) fica na camada de infra. Nos testes, uma versão em memória só guarda
   quem seria avisado.
2. **No `CancelReservationUseCase`**, o `promoteWaitlist` chama o aviso para
   cada pessoa promovida, **depois** do `save`. Assim só é avisado quem já foi
   promovido de fato.
3. **O envio não é aguardado** (sem `await`) e fica dentro de um
   `try/catch`. O cancelamento responde na hora, e se o envio falhar, o erro
   só é registrado em log.

Isso atende às duas exigências:

- **O cancelamento não fica lento**, porque a resposta não espera o e-mail.
- **Uma falha no e-mail não desfaz o cancelamento**, porque o cancelamento e a
  promoção já foram gravados antes, e o erro do envio é capturado.

**Limitações, e o que eu faria com mais tempo:**


- **Validação de quem é a pessoa.** Hoje basta saber o e-mail de alguém para
  cancelar a reserva dela. Com mais tempo: **login**, ou um **link com token**
  no próprio e-mail de aviso, para que só o dono do e-mail possa confirmar ou
  cancelar a vaga.
- **Concorrência.** Com duas instâncias, dois cancelamentos ao mesmo tempo
  poderiam promover, e avisar, a mesma pessoa duas vezes. A solução é a mesma
  da pergunta a): transação com trava no evento, e o aviso só sai depois que a
  promoção foi gravada.
