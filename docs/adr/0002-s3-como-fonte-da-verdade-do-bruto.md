# 0002. S3 como fonte da verdade do bruto

- **Status:** Aceito
- **Data:** 2026-12-09

## Contexto
O que as fontes de vagas devolvem muda, some ou sai do ar, e a lógica de normalização e de avaliação vai evoluir. O Kafka gratuito guarda só ~3 dias (ADR 0001), então não serve como histórico.

## Decisão
Cada coletor grava a resposta bruta da fonte no **S3** (`raw/<fonte>/<data>.json`) antes de qualquer processamento. O S3 é a fonte da verdade do bruto; Kafka, SQS e Postgres guardam derivados.

## Consequências
- Dá para reprocessar tudo desde o início quando a normalização ou a avaliação mudarem, sem depender da retenção do Kafka nem da fonte.
- Custo de centavos (objetos JSON pequenos, uma vez por dia por fonte).
- O que for derivado precisa poder ser recriado a partir do S3; nada que só exista no Kafka ou no banco pode ser a única cópia de um dado da fonte.
