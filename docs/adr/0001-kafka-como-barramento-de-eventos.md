# 0001. Kafka como barramento de eventos

- **Status:** Aceito
- **Data:** 2026-12-09

## Contexto
Cada vaga avaliada interessa a mais de um consumidor independente: o notificador (Telegram) e o agregador de lacunas, e outros virão. O volume é baixo (uma coleta por dia), e SNS + SQS ou EventBridge resolveriam o problema na AWS. O projeto também existe para fechar uma lacuna de perfil em mensageria e streaming.

## Decisão
Os eventos do domínio (vaga descoberta, vaga avaliada) passam por **Kafka no plano gratuito do Aiven**. A distribuição de trabalho com nova tentativa (coletor → normalizador) continua no **SQS com DLQ**: fila de tarefas e log de eventos são papéis diferentes.

## Consequências
- Vários grupos de consumidores leem o mesmo tópico, cada um no seu ritmo, com replay dentro da retenção.
- Limites do gratuito: até 5 tópicos × 2 partições, ~125 KiB/s e retenção fixa de ~3 dias. A retenção curta é coberta pelo ADR 0002.
- O Lambda lê o Kafka externo pela internet, sem VPC, com SASL/SCRAM + TLS; a senha fica no Secrets Manager (ADR 0006).
- Mais peças para operar do que SNS + SQS, custo aceito pelo aprendizado. Revisar quando houver uso real: se o Kafka só atrapalhar, um ADR novo troca por SNS + SQS ou EventBridge.
