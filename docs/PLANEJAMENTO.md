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

## 3. Endpoints

<!-- Método, rota, corpo e resposta de cada endpoint novo ou alterado. -->

| Método | Rota | Corpo | Resposta |
| --- | --- | --- | --- |
|  |  |  |  |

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

## 6. O caminho que segui

<!-- Em que ordem você fez as coisas, onde travou e como resolveu,
     o que mudou em relação ao plano inicial. -->

## 7. Como testei

<!-- Quais testes escreveu e o que cada um garante. Testes manuais também contam. -->

## 8. Outras mudanças no código existente

<!-- Se mexeu em algo fora da feature, explique o quê e por quê. -->

## 9. O que ficou de fora

<!-- O que você faria com mais tempo. -->

## 10. Perguntas

**a)** Neste projeto os dados ficam em memória e há uma única instância da API.
Num ambiente real, com banco de dados e duas instâncias da API, o que pode dar
errado na promoção automática da fila? Como você evitaria?

**b)** A Enjoy quer avisar por e-mail o membro que saiu da fila e ganhou a vaga.
Como você faria isso sem deixar o cancelamento lento, e sem que uma falha no
envio do e-mail desfaça o cancelamento?
