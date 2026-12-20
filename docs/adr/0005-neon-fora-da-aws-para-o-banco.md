# 0005. Neon fora da AWS para o banco

- **Status:** Aceito
- **Data:** 2026-12-09

## Contexto
O Rumo precisa de Postgres relacional e de busca vetorial (pgvector) para o RAG. O RDS seria o item mais caro de toda a arquitetura, e mantê-lo ligado contraria o ADR 0003.

## Decisão
O banco é **Postgres no plano gratuito do Neon**, com pgvector, na mesma região da AWS (us-east-1). Relacional e vetorial no mesmo banco.

## Consequências
- Custo zero dentro dos limites do plano gratuito do Neon.
- Dependência de um fornecedor fora da AWS: conexão pela internet com TLS, credenciais no Parameter Store (ADR 0006).
- Lambda abre muitas conexões curtas: a conexão passa pelo pooler do Neon (detalhe decidido no marco 1).
- Localmente, os testes usam Postgres em Testcontainers, não o Neon.
