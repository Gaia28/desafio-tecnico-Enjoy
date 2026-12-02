# Planejamento — Cancelamento e lista de espera

> Preencha as seções 1 a 4 **antes** de começar a codar. As demais, ao longo e
> ao final do trabalho. Seja direto: tópicos curtos valem mais que texto longo.

## 1. Como entendi o problema

<!-- Em poucas linhas: o que precisa ser construído e por quê. -->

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
