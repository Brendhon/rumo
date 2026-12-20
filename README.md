# Rumo

**English** · [Português](#português)

> Study project, under construction. Nothing runs in production yet.

Rumo is a job radar. It collects postings from public job APIs and feeds, removes duplicates, compares each posting with the user's profile (RAG) and sends a Telegram message when a good match shows up, with buttons to approve or discard it.

Rumo **never applies to a job on anyone's behalf**. It prepares the material (score, gaps, reasons, a tailored résumé) and hands over the link; the person decides and applies.

## Goals

A hands-on project to practice, end to end and at near-zero cost:

- AWS serverless (Lambda, S3, SQS, API Gateway, CloudFront, EventBridge Scheduler, Cognito)
- Event streaming with Kafka
- PostgreSQL with pgvector (RAG)
- Infrastructure as code with Terraform and deploys through GitHub OIDC
- Java 25 (Spring Boot on the API, plain Java on the workers) and Angular
- An AI-assisted development process: specs (GitHub Spec Kit), automated checks and AI code review, with a human always doing the merge

## Repository layout

| Folder | Contents |
|---|---|
| `front/` | Angular web app (static site) |
| `api/` | Spring Boot API on AWS Lambda |
| `workers/` | Plain Java Lambda functions (collectors, normalizer, evaluator, notifier) |
| `common/` | Shared Java domain model |
| `infra/` | Terraform |
| `specs/` | Feature specifications (Spec Kit) |
| `docs/` | Architecture decision records and diagrams |
| `design/` | Screen prototypes in plain HTML + CSS |

Specs, ADRs and agent instructions are written in Portuguese; code and commits are in English.

## License

[MIT](LICENSE)

---

## Português

> Projeto de estudo, em construção. Nada roda em produção ainda.

O Rumo é um radar de vagas. Ele coleta vagas de APIs e feeds públicos, tira as duplicadas, compara cada vaga com o perfil do usuário (RAG) e avisa no Telegram quando aparece uma boa, com botões para aprovar ou descartar.

O Rumo **nunca se candidata a uma vaga por ninguém**. Ele prepara o material (nota, lacunas, motivo, currículo sob medida) e entrega o link; a pessoa decide e envia.

## Objetivos

Um projeto prático para exercitar, de ponta a ponta e com custo perto de zero:

- AWS serverless (Lambda, S3, SQS, API Gateway, CloudFront, EventBridge Scheduler, Cognito)
- Eventos com Kafka
- PostgreSQL com pgvector (RAG)
- Infraestrutura como código com Terraform e deploy por OIDC do GitHub
- Java 25 (Spring Boot na API, Java puro nos workers) e Angular
- Um processo de desenvolvimento apoiado por IA: specs (GitHub Spec Kit), verificações automáticas e revisão de código por IA, com o merge sempre feito por uma pessoa

## Estrutura do repositório

| Pasta | Conteúdo |
|---|---|
| `front/` | App web em Angular (site estático) |
| `api/` | API Spring Boot no AWS Lambda |
| `workers/` | Funções Lambda em Java puro (coletores, normalizador, avaliador, notificador) |
| `common/` | Modelo de domínio Java compartilhado |
| `infra/` | Terraform |
| `specs/` | Especificações de funcionalidades (Spec Kit) |
| `docs/` | ADRs e diagramas |
| `design/` | Protótipos de tela em HTML + CSS puro |

Specs, ADRs e instruções para agentes ficam em português; código e commits, em inglês.

## Licença

[MIT](LICENSE)
