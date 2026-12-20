# 0003. Sem EC2 nem máquina ligada

- **Status:** Aceito
- **Data:** 2026-12-09

## Contexto
O Rumo é um projeto de estudo com custo perto de zero. A carga é pequena e em rajadas (uma coleta por dia, acessos esporádicos ao painel). Qualquer servidor ligado 24 horas custa mesmo parado.

## Decisão
**Nada fica ligado:** coletores, workers e API rodam em Lambda; o front é site estático no S3 + CloudFront; o agendamento é do EventBridge Scheduler. A tendência de lacunas vem de contagens diárias no Postgres. Kafka Streams fica só como estudo local.

## Consequências
- O custo acompanha o uso e cabe na cota gratuita.
- Partida a frio no Java: mitigada com SnapStart (obrigatório na API, opcional nos workers).
- Ficam de fora, por custo: EC2, MSK, EKS, NAT Gateway, ALB e RDS.
- Processamento contínuo de streams (Kafka Streams, agregações com estado) não roda em produção.
