---
name: handoff
description: >-
  Gera um prompt autocontido para continuar o trabalho atual do Rumo numa conversa nova, com
  objetivo, o que foi feito, decisões, pendências e o próximo passo. Use quando ele pedir handoff,
  "continuar em outro chat" ou passar o trabalho para outro agente.
---

# Handoff

Escreva um prompt que ele cola numa conversa nova para continuar exatamente deste ponto.

## Seções
- **Objetivo:** o que está sendo feito e por quê, em duas ou três frases; a issue do Linear e a spec em `specs/`, se houver.
- **Feito até aqui:** progresso concreto, com caminhos relativos à raiz do repo, branch e hashes de commit.
- **Decisões e porquês:** principalmente as que não se deduzem lendo o código.
- **Em aberto:** o que falta e tudo que não foi verificado.
- **Primeira ação:** o próximo passo concreto, não uma direção vaga.

## Regras
- Autocontido: nada de "como conversamos"; a sessão nova não vê esta.
- Só fatos: nunca diga que algo passou se não rodou; o que não foi verificado aparece como tal.
- Sem segredos, tokens ou saída de `terraform plan`.
- Em pt-BR, num único bloco de código pronto para copiar, sem comentário em volta.
