# Rumo — marco 0: Fundação

Plano geral: `docs/plano.md`. Spec: `specs/001-marco-0-fundacao/`. Detalhado em 2026-12-12.

**Objetivo:** montar o chão do projeto, sem nenhuma funcionalidade ainda: conta AWS segura, repositório, harness (Linear, Spec Kit, agentes, revisão), CI, Terraform e deploy por OIDC.

**Critério de pronto (a prova do marco):** uma página estática "Rumo — em construção" no ar pelo CloudFront, e **uma mudança de texto nela percorre o fluxo inteiro sozinha**:
issue no Linear → branch → PR → CI verde (testes, Sonar, CodeQL, `terraform plan`, Infracost) → revisão do Claude → seu merge → deploy por OIDC → página atualizada → issue em Done. A detecção de drift roda verde no dia seguinte.

Tudo no marco 0 é **tecnologia nova ou configuração sensível**: fazer pelo Orca/terminal, acompanhando, nunca delegado pelo worker do Linear.

**Quem faz o quê:**
- **Você:** tudo que é login, aceite de termos, instalação de app no GitHub, segredo, aprovação de commit e merge.
- **Agente:** escreve os arquivos (Terraform, YAML, POM, docs), explica cada um e roda comandos locais que não exijam credencial.

---

## Fase A — Conta AWS segura (você, no console)
**Concluída em 2026-12-20** (com o Antigravity).

| # | Passo | O que aprende |
|---|---|---|
| A1 | MFA no usuário root; guardar os códigos de recuperação. Root não terá chave de acesso, nunca | por que o root é "break glass" |
| A2 | Usuário IAM pessoal com MFA e política de administrador, para o dia a dia; sair do root | IAM: usuário, política, MFA |
| A3 | Acesso da CLI sem chave longa: `aws login` com as credenciais do console. **Conferido em 2026-12-20: existe** (`aws-cli/2.44.5`, credenciais temporárias, `TYPE = login`); alternativa, se um dia faltar: se não houver, chave de acesso do usuário IAM só na sua máquina, com MFA exigido por política (`aws-vault` ou `aws sts get-session-token`) | credencial temporária × chave longa |
| A4 | Orçamentos `conta-gasto-zero` e `conta-mensal-usd5` com alerta por e-mail; Cost Anomaly Detection; alertas de uso do plano gratuito | trava de custo |
| A5 | Região padrão `us-east-1` no console e na CLI | região × serviço global |

## Fase B — Repositório e esqueleto (agente escreve; você aprova)
**Concluída em 2026-12-20** (com o Claude Code).

| # | Passo | O que aprende |
|---|---|---|
| B1 | Criar `Brendhon/rumo` público, com licença MIT (você cria, ou `gh repo create` com sua aprovação) | — |
| B2 | Monorepo: `front/`, `api/`, `workers/`, `common/`, `infra/`, `specs/`, `docs/`, `design/`; `.gitignore`, `README.md`, `.editorconfig` | organizar um monorepo |
| B3 | `AGENTS.md` (fonte única de instruções, em pt-BR; regra de idioma: código e commits em inglês, README bilíngue com inglês primeiro, specs e ADRs em pt-BR), `.agents/skills/` com symlink `.claude/skills`; skill do draw.io copiada (Apache-2.0) | instruções agnósticas de agente |
| B4 | `docs/adr/`: ADRs 0001 a 0007 a partir do plano (Kafka, S3 como fonte da verdade, sem EC2, convite, Neon, Parameter Store, nunca se candidata), formato curto (contexto, decisão, consequências) | escrever ADR |
| B5 | `docs/diagramas/`: o `.drawio` do plano | diagrama versionado |
| B6 | Maven: POM pai (Java 25) + `common/` com uma classe e um teste JUnit. `api/` e `workers/` ficam para o marco 1 | multi-módulo Maven |
| B7 | `front/`: Angular na versão atual (`ng new`), um teste passando com o runner padrão do `ng new` (anotar qual é); é a página "em construção" | build do Angular para site estático |
| B8 | Spec Kit: `specify init` com a integração `claude` como padrão e `specify integration install codex` e `agy`. **A primeira spec é a do próprio marco 0** | SDD na prática |
| B9 | **Design system em família com o Poente** (decidido em 2026-12-12): reaproveitar do Poente (outro projeto do autor, `web/docs/design-system/MASTER.md`) a estrutura e os nomes dos tokens semânticos em CSS custom properties (`--color-bg-canvas`, `--color-text-secondary`, `--color-accent-soft`...), tipografia, espaçamentos, raios, regra de contraste WCAG AA e ícones Lucide (`lucide-angular`); Tailwind 4. **Trocar** a paleta e a direção visual (o Rumo é painel denso: tabelas, filtros, notas, estados do tracker, diff de currículo; precisa de cores de status bem distintas). **Refazer** os componentes em Angular (os do Poente são React/Radix). Fonte da verdade em arquivo no repo: `front/docs/design-system/MASTER.md` + tokens em CSS; nada fora do repo, para Codex e Antigravity lerem também. Avaliar copiar a skill `design-system` do Poente (scripts de gerar e validar tokens), conferindo a licença | tokens semânticos, design system entre projetos |
| B10 | **`design/`, o Figma local** (decidido em 2026-12-20): `index.html` (galeria), `telas/`, `mock/`, `README.md` (o que é, como abrir, regras). Os protótipos importam o `tokens.css` do `front/` por caminho relativo. **Primeiro protótipo: a página "em construção"**, aprovada por você antes da B7 virar Angular. Fora do deploy e do CI | prototipar no código, tokens compartilhados |

## Fase C — Planejamento: Linear (você faz os logins)
| # | Passo | O que aprende |
|---|---|---|
| C1 | Equipe `Rumo` (prefixo das issues, ex.: `RUM`), um projeto por marco. Ciclos desligados (decidido em 2026-12-20: projeto solo e sem prazo, o projeto do marco já organiza; dá para ligar depois) | projetos, triagem |
| C2 | Integração com o GitHub: branch com o id da issue, PR em rascunho move para In Progress, PR pronto para In Review, merge para Done. **Não** ligar a sincronização de issues do GitHub | automação de status |
| C3 | Issues do marco 0: uma por passo deste arquivo (ou por fase) | quebrar trabalho em issues |
| C4 | MCP do Linear no Claude Code, no Codex e no Antigravity (login pelo navegador, uma vez por agente) | MCP |
| C5 | Worker local: pasta de trabalho restrita ao repo do Rumo; delegar **uma** issue trivial de teste (ex.: corrigir um texto do README) para validar que funciona no plano gratuito | delegação a agente |

## Fase D — CI e qualidade (agente escreve; você conecta as contas)
| # | Passo | O que aprende |
|---|---|---|
| D1 | `.github/workflows/ci.yml`: Maven (setup-java 25), Angular (lint e teste), JaCoCo; roda em todo PR | GitHub Actions |
| D1b | Comandos do CI definidos na fase B: `./mvnw verify`, `npm test -- --watch=false`, `npm run build:all` (as duas línguas) e `check-contrast.cjs` (contraste e daltonismo dos tokens) | gates de qualidade |
| D2 | SonarQube Cloud: login com o GitHub, importar o repo, segredo `SONAR_TOKEN`, Quality Gate no código novo; excluir `design/` da análise (`sonar.exclusions`) | análise estática, Quality Gate |
| D3 | CodeQL (Java e TypeScript) | análise de segurança |
| D4 | Renovate: instalar o app; configuração mínima agrupando atualizações | dependências automatizadas |
| D4b | Major do Renovate vira issue no Linear (`renovate-major.yml`), ligada ao PR; patch e minor com merge automático a partir da D6 (constituição 1.1.0) | dependências sem revisão semanal |
| D5 | release-please + Conventional Commits | versão e changelog automáticos |
| D6 | Proteção da `main` (ruleset `main`, sem exceção, nem a sua): PR obrigatório com 0 aprovações (o GitHub não deixa aprovar o próprio PR), conversas resolvidas, só squash com o título do PR, histórico linear, sem force push nem exclusão. Checks obrigatórios amarrados ao app de origem: `java`, `front`, `design`, `sonar`, `pr-title` e `SonarCloud Code Analysis`; resultado do CodeQL sem alerta de segurança alto ou crítico. Branch atualizada antes do merge: desligado, para os PRs do Renovate não dispararem CI em cadeia. Auto-merge ligado: patch e minor do Renovate entram sozinhos; major continua manual (revisar na G3). Emergência: desativar o ruleset em Settings → Rules | proteção de branch |

## Fase E — Revisão por IA (você instala; agente configura)
| # | Passo | O que aprende |
|---|---|---|
| E1 | **Adiado em 2026-12-22, reavaliar na G3.** CodeRabbit: instalar o app só neste repo; `.coderabbit.yaml` em pt-BR, apontando para o `AGENTS.md` | revisão automatizada |
| E2 | Claude: `/install-github-app` ou manual (`claude setup-token` → segredo `CLAUDE_CODE_OAUTH_TOKEN`). Workflow só em PRs do dono, fora de rascunho, nunca `pull_request_target`, permissões mínimas, prompt contra `AGENTS.md` e specs. Lembrete para renovar o token antes de 1 ano | segurança de Actions com IA |

## Fase F — Terraform e OIDC (o coração do marco)
| # | Passo | O que aprende |
|---|---|---|
| F1 | `infra/bootstrap/`: bucket do estado (versionado, criptografado, sem acesso público), provedor OIDC do GitHub e dois papéis: `rumo-plan` (somente leitura + leitura e trava do estado) e `rumo-deploy` (só os serviços do Rumo, aceito só do ambiente `production` deste repo). Roda **uma vez, da sua máquina**, com estado local; depois migra o estado para o bucket (`terraform init -migrate-state`) | o problema do ovo e da galinha; OIDC; privilégio mínimo |
| F2 | `infra/`: backend S3 com trava nativa (`use_lockfile = true`), provider com tags padrão (`projeto = rumo`), variáveis (`coleta_cron` já declarada para o marco 1) | estado remoto, trava, variáveis |
| F3 | Primeiro recurso real: bucket do site + CloudFront com OAC servindo a página "em construção" | S3 privado + CDN |
| F3b | i18n: publicar `/pt-BR/` e `/en/` e escolher a inicial (ex.: CloudFront Function pelo `Accept-Language`); cache longo para os arquivos com hash | i18n na CDN, cache |
| F4 | Importar os dois orçamentos criados no console para o Terraform (`import`), mantendo os limiares de hoje (`conta-gasto-zero` > US$ 0,01; `conta-mensal-usd5` 85% real, 100% real, 100% previsto); avaliar importar também a assinatura do Cost Anomaly Detection (o monitor é gerenciado pela AWS) | `terraform import`: trazer o que foi feito à mão para o código |
| F5 | Workflows: `plan` comentado no PR (papel `rumo-plan`) + Infracost (chave gratuita, segredo `INFRACOST_API_KEY`); `apply` no merge, no ambiente `production` com sua aprovação (papel `rumo-deploy`); deploy do front (build → S3 → invalidação do CloudFront) | CI/CD de infraestrutura |
| F6 | Detecção de drift diária: `plan -refresh-only -detailed-exitcode -lock=false` com `rumo-plan`; código 2 abre issue no Linear e avisa no Telegram (o bot do Telegram pode ficar para o marco 5; até lá, só a issue) | drift |
| F7 | Teste do drift: mudar uma tag do bucket pelo console e ver o job acusar; desfazer com `apply` | ver o drift acontecer |

## Fase G — Prova final e fechamento
| # | Passo |
|---|---|
| G1 | Fazer o critério de pronto do topo deste arquivo, do começo ao fim |
| G2 | Confirmar o que ficou pendente: serviços do plano gratuito da AWS usados até aqui; worker do Linear no plano gratuito; se arquivar issues libera espaço |
| G3 | Retrospectiva curta: o que travou, quanto tempo cada fase levou, quantos comentários de revisão foram aceitos |
| G4 | Teste comparativo de agentes (enquanto houver Codex): anotar retrabalho, comentários aceitos e limite atingido por agente |
| G5 | Post no LinkedIn (projeto de estudo, foco em recrutadores): "montei o harness antes da primeira linha de produto" |

## Ordem e dependências
```
A (conta) ──┬─> F (Terraform/OIDC) ──> F5/F6 (workflows de infra)
            │
B (repo) ───┼─> D (CI) ──> D6 (proteção da main, por último: precisa dos checks existindo)
            │
C (Linear)  └─> E (revisores)
                         └──────────────> G (prova final)
```
- A antes de F: o bootstrap precisa da sua credencial.
- B antes de C2, D e E: integração e workflows precisam do repo.
- Dentro da B: B9 (tokens) → B10 (protótipo "em construção" aprovado) → B7 (a mesma página em Angular).
- D6 por último na fase D: os checks obrigatórios só podem ser marcados depois de rodarem uma vez.
- Até D6 existir, os commits iniciais vão direto na `main` (com sua aprovação); a partir dela, tudo por PR, inclusive o resto do marco.

## Ações que pedem sua aprovação explícita
Login em AWS, GitHub, Linear, SonarQube Cloud, Infracost, CodeRabbit e Anthropic; instalar apps no GitHub; criar segredos; criar o repo; cada commit, push e merge; o primeiro `terraform apply` do bootstrap. O agente mostra o que vai fazer e espera o "pode".
