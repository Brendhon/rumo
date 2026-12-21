# Constituição do Rumo

Princípios que todo plano (`/speckit-plan`) precisa respeitar. As regras operacionais moram no `AGENTS.md` e as decisões de arquitetura em `docs/adr/`; aqui fica só o princípio e o link para o dono.

## Princípios

### I. O usuário decide, o Rumo prepara (inegociável)
O Rumo nunca envia candidatura, nunca preenche formulário de vaga e nunca age em nome do usuário num site de terceiros (ADR 0007). Só usa fontes com API ou feed público. Toda afirmação que a IA gera para o usuário cita o trecho do perfil de origem; sem origem, não sai.

### II. Custo perto de zero
Nada fica ligado (ADR 0003): serverless, cota gratuita e serviços gratuitos fora da AWS quando a AWS cobraria (ADR 0005). Um plano que crie recurso pago, ou um recurso da lista proibida do `AGENTS.md` (seção Custo), precisa justificar o custo e ter aprovação.

### III. Repositório público, segredo nenhum (inegociável)
Nenhum segredo em código, arquivo, log, issue ou PR; segredos no Parameter Store (ADR 0006). Plano do Terraform nunca em público. Deploy só por OIDC. Detalhes: `AGENTS.md`, seção Segurança.

### IV. Spec antes do código, prova antes do pronto
Funcionalidade começa pela spec em `specs/`; tela nova, pelo protótipo aprovado em `design/telas/`. Cada requisito tem um teste ou verificação que o prova, e a tarefa só termina com o gate verde (skill `gate`). Testes de integração usam as dependências reais em contêiner (Testcontainers), não substitutos em memória.

### V. Simples e legível, porque é para aprender
A solução mais simples que cumpre a spec. Uma tecnologia nova por vez, explicada. Spring Boot só na API; workers em Java puro. Complexidade a mais (nova dependência, nova camada, novo serviço) só com o motivo escrito no plano.

## Idioma
Specs, planos, tarefas e esta constituição em pt-BR; código, commits e nomes de recursos em inglês (`AGENTS.md`, seção Idioma).

## Processo
- A IA nunca faz merge. Todo PR passa pelas verificações automáticas e por uma revisão com contexto novo antes do merge do Brendhon.
  - Exceção: o automerge do Renovate. Não é IA; é uma regra fixa do GitHub que só faz merge de atualização de dependência patch ou minor quando todos os checks obrigatórios da `main` estão verdes. Major nunca entra sozinha.
  - Nenhum agente de IA decide merge, nem de dependência: changelog e notas de versão são texto de terceiros.
  - Motivo (2026-12-21): tirar do Brendhon a revisão semanal dos PRs de dependência sem dar poder de merge a um julgamento não determinístico.
- Commit, push, login, segredo e `terraform apply` só com aprovação explícita dele.

## Governança
Esta constituição vale sobre qualquer plano ou tarefa. Mudar um princípio exige PR aprovado pelo Brendhon, com o motivo no corpo; se a mudança contrariar um ADR, o ADR novo vem junto. Versão semântica: MAJOR remove ou inverte um princípio, MINOR acrescenta, PATCH só esclarece.

**Versão**: 1.1.0 | **Ratificada**: 2026-12-20 | **Última emenda**: 2026-12-21
