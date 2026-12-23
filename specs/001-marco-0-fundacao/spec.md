# Feature Specification: Marco 0 — Fundação

**Feature Branch**: `001-marco-0-fundacao`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Montar o chão do projeto, sem nenhuma funcionalidade de produto: conta de nuvem segura, repositório, processo (planejamento, specs, agentes, revisão), integração contínua, infraestrutura como código e deploy sem credencial longa. A prova é uma página 'Rumo — em construção' no ar, e uma mudança de texto nela percorrendo o fluxo inteiro sozinha."

## User Scenarios & Testing *(mandatory)*

Atores: **o mantenedor** (o Brendhon, única pessoa que aprova e faz merge; a única exceção é o merge automático de dependências patch e minor, FR-005), **os agentes de IA** (Claude Code, Codex, Antigravity), que escrevem e revisam, e **o visitante** (recrutador ou curioso), que vê a página e o repositório públicos.

### User Story 1 - Uma mudança percorre o fluxo inteiro sozinha (Priority: P1)

O mantenedor abre uma issue pedindo para mudar um texto da página "em construção". Um agente cria a branch e o PR; as verificações automáticas e a revisão por IA rodam; o mantenedor faz o merge; o deploy acontece sem passo manual além da aprovação do ambiente de produção; a página muda no ar e a issue vai para concluída.

**Why this priority**: é o critério de pronto do marco. Prova que todas as peças (planejamento, repositório, verificações, revisão, infraestrutura, deploy) funcionam juntas.

**Independent Test**: abrir uma issue com uma mudança de texto e acompanhar até a página pública mostrar o texto novo e a issue estar concluída.

**Acceptance Scenarios**:

1. **Given** uma issue aberta no planejamento, **When** o PR ligado a ela é aberto, **Then** a issue passa sozinha para "em andamento" se o PR for rascunho, ou para "em revisão" se já estiver pronto.
2. **Given** um PR aberto, **When** as verificações rodam, **Then** build, testes, análise estática, análise de segurança, revisão por IA e, se mudar infraestrutura, a prévia e o custo estimado da infraestrutura aparecem no próprio PR.
3. **Given** um PR com alguma verificação obrigatória falhando, **When** alguém tenta o merge, **Then** o merge é bloqueado.
4. **Given** um PR verde e o merge feito pelo mantenedor, **When** o mantenedor aprova o ambiente de produção, **Then** a página pública mostra o texto novo e a issue passa para concluída.

---

### User Story 2 - A infraestrutura é código e não desvia (Priority: P2)

Toda a infraestrutura da página existe em código versionado. Uma mudança feita à mão no console é detectada no dia seguinte, sem expor detalhes da conta em público.

**Why this priority**: sem isso, o deploy da história 1 depende de configuração manual que ninguém revisa; e é a lacuna de perfil (Terraform, OIDC) que o projeto quer fechar.

**Independent Test**: mudar à mão uma etiqueta de um recurso e conferir que a verificação diária acusa a diferença e abre uma issue; desfazer pelo código.

**Acceptance Scenarios**:

1. **Given** a infraestrutura igual ao código, **When** a verificação diária roda, **Then** ela termina verde e não abre issue.
2. **Given** um recurso alterado à mão, **When** a verificação diária roda, **Then** ela abre (ou atualiza) uma issue no planejamento com a lista de recursos afetados, e nada além disso aparece em log ou issue públicos.
3. **Given** o deploy automatizado, **When** ele acessa a nuvem, **Then** usa credenciais temporárias emitidas para aquele repositório e ambiente, nunca uma chave guardada.

---

### User Story 3 - O repositório está pronto para qualquer agente (Priority: P3)

Qualquer um dos três agentes abre o repositório, lê as mesmas instruções, segue o mesmo fluxo de spec e roda o mesmo gate, sem configuração específica por agente.

**Why this priority**: o processo do projeto depende de trocar de agente por tarefa sem perder regras; mas a história 1 pode ser provada com um agente só.

**Independent Test**: em cada agente, pedir uma spec nova e rodar o gate; conferir que todos usam as mesmas instruções e o mesmo modelo de spec.

**Acceptance Scenarios**:

1. **Given** o repositório clonado, **When** um agente começa uma tarefa, **Then** ele encontra as instruções do projeto, as skills e a constituição sem arquivos duplicados por agente.
2. **Given** o repositório clonado numa máquina com o JDK e o Node, **When** o gate roda, **Then** o build e os testes do back-end e do front-end passam sem instalar o Maven à mão.
3. **Given** o protótipo da página e o app, **When** os dois são abertos, **Then** usam os mesmos tokens de design, sem cópia.

---

### Edge Cases

- O revisor de IA fica sem cota ou fora do ar: o merge continua possível. Só as verificações determinísticas (build, testes, análise estática e de segurança) são obrigatórias; a revisão por IA roda em todo PR do mantenedor (FR-004), mas não bloqueia.
- O PR recebe novos commits depois de revisado: a revisão não roda de novo sozinha; o mantenedor pede outra quando a mudança justificar.
- O deploy falha depois do merge: a página continua na versão anterior, e a falha aparece no workflow e na issue.
- A detecção de desvio falha por erro (credencial, rede), e não por desvio: ela não pode ser confundida com "houve desvio" nem com "tudo certo".
- Alguém de fora abre uma issue ou um PR no repositório público: isso nunca vira tarefa de agente nem dispara workflow com segredos.
- Uma atualização de dependência patch ou minor quebra alguma verificação obrigatória: o merge automático não acontece, e o PR fica aberto esperando o mantenedor.
- A issue de atualização major é criada por automação a partir de um texto fixo (pacote, versões e link do PR), nunca com changelog ou notas de versão, que são texto de terceiros.
- O plano gratuito da nuvem bloqueia um serviço necessário: o marco para e a decisão (trocar de serviço ou fazer upgrade) volta para o mantenedor.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O repositório MUST ser público, com licença MIT, estrutura de monorepo e um arquivo único de instruções para agentes.
- **FR-002**: Toda mudança proposta (PR) MUST rodar build, testes e cobertura do back-end e do front-end, além de análise estática e análise de segurança, com o resultado no próprio PR.
- **FR-003**: PR que muda infraestrutura MUST mostrar a prévia da mudança e o custo estimado, sem publicar valores ou identificadores da conta.
- **FR-004**: Todo PR do mantenedor MUST receber revisão por IA com contexto novo, revisando contra as instruções do projeto e as specs. A revisão MUST rodar uma vez, quando o PR fica pronto (fora de rascunho), e de novo só a pedido do mantenedor. A IA MUST NOT fazer merge nem aprovar o próprio trabalho.
- **FR-005**: A branch principal MUST aceitar mudanças só por PR com as verificações determinísticas verdes (a revisão por IA não é obrigatória), merge por squash e histórico linear, sem push direto de ninguém. O merge é do mantenedor; a única exceção é a atualização de dependência patch ou minor aberta pela automação de dependências, que entra por merge automático nativo da plataforma só com todas as verificações obrigatórias verdes. Nenhum agente de IA faz merge.
- **FR-006**: Toda a infraestrutura MUST estar em código, com o estado remoto versionado, criptografado, sem acesso público e com trava contra execuções simultâneas.
- **FR-007**: O deploy MUST usar credenciais temporárias por identidade federada; o papel de leitura (prévia e detecção de desvio) MUST ser separado do papel de escrita, e o de escrita MUST valer só para o ambiente de produção deste repositório, com aprovação do mantenedor.
- **FR-008**: A página "Rumo — em construção" MUST ser servida por HTTPS, por uma CDN, a partir de armazenamento privado.
- **FR-009**: Uma verificação diária MUST detectar desvio entre a infraestrutura real e o código e, havendo desvio, abrir ou atualizar uma issue com a lista de recursos afetados.
- **FR-010**: Issues de planejamento MUST mudar de status sozinhas pelo ciclo do PR (rascunho → em andamento, aberto e pronto → em revisão, merge → concluída); issues do GitHub MUST NOT ser sincronizadas para o planejamento.
- **FR-011**: Nenhum segredo MUST aparecer em arquivo versionado, log, issue ou PR.
- **FR-012**: Os orçamentos e alertas de custo da conta MUST estar no código, com os limiares definidos na criação deles.
- **FR-013**: Specs MUST ser versionadas no repositório e utilizáveis pelos três agentes.
- **FR-014**: O protótipo e o app MUST usar o mesmo arquivo de tokens de design, e a página MUST atender contraste WCAG AA.
- **FR-015**: As versões de dependências MUST ser atualizadas por automação, agrupadas; patch e minor MUST entrar por merge automático (FR-005); major MUST abrir PR próprio, marcado como major, sem merge automático, e gerar uma issue no planejamento ligada a esse PR. Versão e changelog MUST ser gerados a partir das mensagens de commit.

### Key Entities *(include if feature involves data)*

- **Issue**: unidade de trabalho no planejamento; tem status e se liga a uma branch e um PR.
- **Spec**: descrição versionada de uma funcionalidade (o quê e por quê), com plano e tarefas.
- **Pull request**: a mudança proposta; carrega verificações, revisões e o merge.
- **Verificação**: resultado automático ligado a um PR (build, testes, análise, prévia de infraestrutura, revisão).
- **Ambiente de produção**: o único ambiente na nuvem; o deploy para ele exige aprovação.
- **Estado da infraestrutura**: o registro do que o código criou na nuvem; base da prévia e da detecção de desvio.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Uma mudança de texto vai da issue aberta à página pública atualizada e à issue concluída com no máximo três ações humanas: o merge, a aprovação do ambiente de produção e, se for o caso, a resposta a um comentário de revisão.
- **SC-002**: A verificação de desvio roda verde no dia seguinte ao primeiro deploy, e um desvio provocado de propósito é acusado na execução seguinte.
- **SC-003**: Zero alertas da varredura de segredos do repositório e zero segredos em logs dos workflows.
- **SC-004**: Nenhum alerta do orçamento mensal disparado durante o marco.
- **SC-005**: Cada um dos três agentes cria uma spec e roda o gate no repositório sem configuração específica por agente.
- **SC-006**: A página pública passa numa auditoria de acessibilidade sem falha de contraste.

## Assumptions

- O mantenedor é a única pessoa que aprova, faz merge e escreve issues no planejamento. Exceções, ambas automações determinísticas: o merge automático de dependências patch e minor (FR-005) e a issue de atualização major (FR-015).
- Ferramentas, conforme o plano do projeto: GitHub (repositório, Actions, OIDC), Linear gratuito (planejamento), GitHub Spec Kit (specs), SonarQube Cloud, CodeQL, Renovate, release-please, a GitHub Action do Claude Code (revisão), Terraform, Infracost, AWS em us-east-1 (S3, CloudFront, IAM, Budgets).
- A revisão por IA usa um revisor só, o Claude Code. Um segundo revisor (CodeRabbit) fica adiado e será reavaliado na retrospectiva do marco (G3).
- A conta da AWS já está protegida (MFA no root sem chave de acesso, usuário IAM com MFA, CLI com credencial temporária, orçamentos e alertas criados, região us-east-1): fase A, concluída em 2026-12-20.
- Fora do escopo: qualquer funcionalidade do produto (coleta, avaliação, login), domínio próprio e o aviso de desvio pelo Telegram (até o bot existir, só a issue).
- Os limites dos planos gratuitos (Linear, SonarQube Cloud, AWS) e a cota da assinatura do Claude bastam para um mantenedor; se um deles bloquear o fluxo, a decisão volta para o mantenedor.

## Clarifications

### Session 2026-12-20

- Q: A revisão por IA é verificação obrigatória para o merge? → A: Não. Só as verificações determinísticas bloqueiam; a revisão por IA roda sempre, mas não trava o merge se o revisor estiver sem cota ou fora do ar.

### Session 2026-12-21

- Q: Atualizações de dependência podem entrar sem o merge do mantenedor? → A: Só patch e minor, abertas pelo Renovate, pelo auto-merge nativo do GitHub e com todas as verificações obrigatórias verdes. Major abre PR com o rótulo major, nunca tem merge automático e gera uma issue no Linear ligada ao PR. Nenhum agente de IA faz merge (constituição 1.1.0).

### Session 2026-12-22

- Q: Quem faz a revisão por IA no marco 0, e quando ela roda? → A: Só a GitHub Action do Claude Code; o CodeRabbit fica adiado até a retrospectiva (G3). Roda uma vez quando o PR do mantenedor fica pronto e, depois de novos commits, só quando ele pede com o rótulo `review`. Continua sem bloquear o merge.
- Q: Que evento do PR move a issue para cada status? → A: Rascunho → em andamento; aberto e pronto → em revisão; merge → concluída. PR pronto já significa esperando revisão, e o planejamento não reagiu à revisão feita pelo bot.
