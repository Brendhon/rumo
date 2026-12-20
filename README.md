# 🧭 Rumo

**English** · [Português](#português)

> 🚧 Study project under construction. Nothing runs in production yet.

Welcome to **Rumo** — a job radar designed to help you find relevant opportunities without the daily noise. It collects postings from public job APIs and feeds, removes duplicates, compares each posting with your profile (RAG), and sends a Telegram message when a good match shows up, with buttons to approve or discard it.

Rumo **never applies to a job on anyone's behalf**. It prepares the material (score, gaps, reasons, and tailored résumé suggestions) and hands over the link — you decide and apply.

## ⚙️ How it works

```text
Public sources → Collection → Deduplication → Profile match (RAG) → Telegram alert
```

- 🌐 **Public sources:** only APIs and public feeds — LinkedIn is never scraped.
- 📥 **Collection:** scheduled collectors fetch postings and keep the raw payloads in S3 as the source of truth.
- 🧹 **Deduplication:** postings are standardized and deduplicated before being published as events.
- 🧠 **Profile match (RAG):** postings are filtered by preferences and compared with the user's profile (pgvector + LLM) to produce a score, reasons, and gaps grounded in the profile excerpt.
- 📲 **Telegram alert:** good matches arrive with buttons to approve or discard, plus the direct link to apply manually.

## 🚧 Status

We are currently at **Milestone 0 — Foundation**: setting up the AWS account guardrails, repository, harness, CI, AI review, and Terraform/OIDC foundations before writing product features.

Follow along in the [Milestone 0 checklist](docs/marcos/marco-0.md) and the [project plan](docs/plano.md).

## 🎯 Goals

A hands-on project to practice, end to end and at near-zero cost:

- ☁️ AWS serverless (Lambda, S3, SQS, API Gateway, CloudFront, EventBridge Scheduler, Cognito)
- 📨 Event streaming with Kafka
- 🧬 PostgreSQL with pgvector (RAG)
- 🏗️ Infrastructure as code with Terraform and deploys through GitHub OIDC
- ☕ Java 25 (Spring Boot on the API, plain Java on the workers) and Angular
- 🤖 An AI-assisted development process: specs (GitHub Spec Kit), automated checks, and AI code review — with a human always doing the merge

## 🗂️ Repository layout

| Folder | Contents |
|---|---|
| `front/` | Angular web app (static site) |
| `api/` | Spring Boot API on AWS Lambda |
| `workers/` | Plain Java Lambda functions (collectors, normalizer, evaluator, notifier) |
| `common/` | Shared Java domain model |
| `infra/` | Terraform |
| `specs/` | Feature specifications (Spec Kit) |
| `docs/` | Project plan, milestones, architecture decision records, and diagrams |
| `design/` | Screen prototypes in plain HTML + CSS |

## 📚 Documentation

Project docs, specs, ADRs, and agent instructions are written in Portuguese; code and commits are in English.

- 🗺️ [Project plan (`docs/plano.md`)](docs/plano.md) — product, architecture, process, and milestones
- ✅ [Milestone 0 (`docs/marcos/marco-0.md`)](docs/marcos/marco-0.md) — foundation checklist
- 🏛️ [Architecture decision records (`docs/adr/`)](docs/adr/) — decisions and trade-offs
- 🎨 [Design system (`front/docs/design-system/MASTER.md`)](front/docs/design-system/MASTER.md) — tokens, typography, and contrast rules

## 📄 License

[MIT](LICENSE)

---

## Português

> 🚧 Projeto de estudo, em construção. Nada roda em produção ainda.

Bem-vindo ao **Rumo** — um radar de vagas feito para ajudar você a acompanhar oportunidades relevantes sem o ruído do dia a dia. Ele coleta vagas de APIs e feeds públicos, tira as duplicadas, compara cada vaga com o seu perfil (RAG) e avisa no Telegram quando aparece uma boa, com botões para aprovar ou descartar.

O Rumo **nunca se candidata a uma vaga por ninguém**. Ele prepara o material (nota, lacunas, motivo e sugestões de currículo sob medida) e entrega o link — a pessoa decide e envia.

## ⚙️ Como funciona

```text
Fontes públicas → Coleta → Deduplicação → Comparação com o perfil (RAG) → Aviso no Telegram
```

- 🌐 **Fontes públicas:** apenas APIs e feeds públicos — nunca raspamos o LinkedIn.
- 📥 **Coleta:** coletores agendados buscam as vagas e guardam o bruto no S3 como fonte da verdade.
- 🧹 **Deduplicação:** as vagas são padronizadas e deduplicadas antes de virar eventos.
- 🧠 **Comparação com o perfil (RAG):** as vagas passam por filtro de preferências e são comparadas com o perfil do usuário (pgvector + LLM), gerando nota, motivo e lacunas com o trecho do perfil citado.
- 📲 **Aviso no Telegram:** as boas combinações chegam com botões para aprovar ou descartar, junto do link direto para a candidatura manual.

## 🚧 Status

Estamos no **marco 0 — Fundação**: preparando as travas da conta AWS, o repositório, o harness, o CI, a revisão por IA e a base de Terraform/OIDC antes das funcionalidades do produto.

Acompanhe no [checklist do marco 0](docs/marcos/marco-0.md) e no [plano do projeto](docs/plano.md).

## 🎯 Objetivos

Um projeto prático para exercitar, de ponta a ponta e com custo perto de zero:

- ☁️ AWS serverless (Lambda, S3, SQS, API Gateway, CloudFront, EventBridge Scheduler, Cognito)
- 📨 Eventos com Kafka
- 🧬 PostgreSQL com pgvector (RAG)
- 🏗️ Infraestrutura como código com Terraform e deploy por OIDC do GitHub
- ☕ Java 25 (Spring Boot na API, Java puro nos workers) e Angular
- 🤖 Um processo de desenvolvimento apoiado por IA: specs (GitHub Spec Kit), verificações automáticas e revisão de código por IA — com o merge sempre feito por uma pessoa

## 🗂️ Estrutura do repositório

| Pasta | Conteúdo |
|---|---|
| `front/` | App web em Angular (site estático) |
| `api/` | API Spring Boot no AWS Lambda |
| `workers/` | Funções Lambda em Java puro (coletores, normalizador, avaliador, notificador) |
| `common/` | Modelo de domínio Java compartilhado |
| `infra/` | Terraform |
| `specs/` | Especificações de funcionalidades (Spec Kit) |
| `docs/` | Plano do projeto, marcos, ADRs e diagramas |
| `design/` | Protótipos de tela em HTML + CSS puro |

## 📚 Documentação

A documentação do projeto, specs, ADRs e instruções para agentes ficam em português; código e commits, em inglês.

- 🗺️ [Plano do projeto (`docs/plano.md`)](docs/plano.md) — produto, arquitetura, processo e marcos
- ✅ [Marco 0 (`docs/marcos/marco-0.md`)](docs/marcos/marco-0.md) — checklist da fundação
- 🏛️ [Decisões de arquitetura (`docs/adr/`)](docs/adr/) — decisões e trade-offs
- 🎨 [Design system (`front/docs/design-system/MASTER.md`)](front/docs/design-system/MASTER.md) — tokens, tipografia e regras de contraste

## 📄 Licença

[MIT](LICENSE)
