# Rumo (radar de vagas) — plano do projeto

Projeto pessoal de estudo para praticar AWS, Kafka/mensageria, PostgreSQL, RAG/banco vetorial, Terraform e Spring Security/JPA, com um processo de desenvolvimento inteiro apoiado por IA (harness). Ritmo: sem pressa, um marco por vez, entendendo cada passo.

Planejado a partir de 2026-12-08; migrado para o repositório em 2026-12-20. O que ainda depende de confirmação está marcado com **[CONFERIR]**.

## 1. O produto
Coleta vagas de fontes públicas, tira duplicadas, compara cada vaga com o perfil do usuário (RAG) e avisa no Telegram quando aparece uma boa, com botões para aprovar ou descartar.
- **Nome:** Rumo. A IA que avalia as vagas e, depois, sugere ajustes no currículo é a **Ariadne**: dá o fio, quem caminha é a pessoa.
- **Não se candidata por ninguém.** Prepara (nota, lacunas, motivo, currículo) e o humano decide e envia. 
- **Só fontes com API ou feed público** (a lista de candidatas vem de um estudo anterior de fontes de vagas). Nunca raspar LinkedIn.
- **Acesso por convite:** multiusuário desde o início, cadastro só para convidados, com cota por usuário. Conta de demonstração somente leitura, com dados de exemplo, para recrutadores.

### Funcionalidades
Fica o que roda sozinho num servidor; sai o que precisa de alguém ao lado ou de navegador.

**Núcleo (marcos 1 a 5)**
1. Coleta agendada de fontes públicas, sem duplicadas.
2. Perfil do usuário: currículo base (PDF ou texto) quebrado em trechos com embeddings; preferências (stack, senioridade, remoto, salário mínimo, termos que eliminam a vaga).
3. Avaliação: nota, motivo e lacunas, citando o trecho do perfil que sustenta cada uma.
4. Telegram com botões Aprovar e Descartar (motivo opcional).
5. Painel web: fila, filtros, detalhes, histórico.
6. Lacunas: ranking e tendência de 7 e 30 dias.
7. Tracker de candidaturas: aprovada → candidatei → entrevista → oferta ou recusada (marcado à mão; o radar entrega o link direto da vaga).
8. Convites, conta de demonstração, exclusão de conta (LGPD).

**Segundo ciclo: currículo sob medida por sugestões** (contra o currículo gerado por IA sem escolha de modelo e com texto artificial)
- O usuário escreve o **currículo base**, com o próprio texto; ele é a fonte da verdade.
- A IA **sugere ajustes** em vez de reescrever: reordenar, destacar o que a vaga pede, trocar por um bullet que o usuário já escreveu, encurtar.
- O usuário **aceita ou recusa cada sugestão** vendo a diferença lado a lado.
- **Modelos** em HTML/CSS (2 ou 3) à escolha; PDF pela impressão do navegador (`@media print`), sem Chromium no Lambda.
- **Guarda de honestidade:** toda sugestão cita o trecho do perfil de origem; afirmação sem origem é barrada.
- **Evals (Promptfoo):** fato inventado, palavras proibidas ("apaixonado", "sinergia"...), manutenção do tom.

**Extras (no fim)**
- Carta e respostas de formulário, com o mesmo mecanismo do currículo.
- Chat auxiliar (consulta ao banco + RAG).
- Kafka Streams local, k3d + Helm, teste de carga k6.

**Fora, por decisão** (ver ADR 7)
- Candidatura automática, preencher ou enviar formulários.
- Raspagem do LinkedIn.

## 2. Arquitetura (custo perto de zero)
```
EventBridge Scheduler (1x por dia, 8h, configurável)
   └─> Lambda coletor (um por fonte) ─> S3 raw/<fonte>/<data>.json (fonte da verdade)
         └─> SQS (+ DLQ) ─> Lambda normalizador (padroniza, tira duplicadas)
               └─> Kafka "vagas.descobertas"
                     └─> Lambda avaliador (filtro de preferências → pgvector → Gemini nas melhores)
                           └─> Kafka "vagas.avaliadas" ─> notificador (Telegram) e agregador de lacunas
Angular (S3 + CloudFront) ─> API Gateway HTTP ─> Lambda com Spring Boot (SnapStart) ─> Postgres
Login: Cognito + Google, convite verificado no gatilho Pre sign-up
```

| Peça | Escolha | Por quê | Custo |
|---|---|---|---|
| Agendamento | EventBridge Scheduler, **1x por dia às 8h (America/Sao_Paulo)** | cron sem máquina ligada; horário em variável do Terraform (`coleta_cron`, padrão `cron(0 8 * * ? *)`), mudável por `terraform.tfvars` ou `TF_VAR_coleta_cron` sem mexer no código. Decidido em 2026-12-12: a frequência quase não muda o custo (duplicadas não passam pela IA); 1x evita barulho no Telegram e casa com a cota diária. Rever no marco 5 com dados (vagas boas publicadas à tarde → 2x) | cota gratuita |
| Coletores, workers, API | Lambda | paga por uso; nada fica ligado | cota gratuita permanente |
| Bruto | S3 | fonte da verdade, reprocessamento completo | centavos |
| Fila de tarefas | SQS + DLQ | distribuir trabalho com nova tentativa; mostra fila × log | cota gratuita |
| Eventos do domínio | Kafka no Aiven gratuito | vários consumidores independentes, replay curto; aprendizado (ver ADR) | 0 |
| Banco + vetores | Postgres no Neon gratuito + pgvector | relacional e vetorial juntos; RDS seria o item mais caro | 0 |
| API | Spring Boot no Lambda + API Gateway HTTP | Java, Spring Security, JPA | centavos |
| Front | Angular no S3 + CloudFront | site estático, sem servidor | cota gratuita |
| Login | Cognito + Google | OAuth2 Resource Server no Spring; nunca usar SMS | cota gratuita |
| IA | Gemini API (nota e embeddings) | plano pré-pago, saldo como teto; dados não usados para treino | saldo pré-pago |
| Notificação | Bot do Telegram | gratuito, botões, webhook | 0 |
| Segredos | Parameter Store; senha do Kafka no Secrets Manager (o gatilho Kafka do Lambda exige) | | ~US$ 0,40/mês |
| Infra | Terraform | tudo em código, `destroy` apaga tudo | 0 |

Fatos conferidos:
- Lambda lê Kafka externo pela internet, sem VPC, com SASL/SCRAM + TLS; no modo padrão não há custo além da execução ([docs](https://docs.aws.amazon.com/lambda/latest/dg/with-kafka-process.html)).
- Aiven gratuito: até 5 tópicos × 2 partições, ~125 KiB/s, retenção fixa de ~3 dias ([docs](https://aiven.io/docs/products/kafka/free-tier/kafka-free-tier)). SASL aceito no gratuito: SCRAM-SHA-256/512 habilitados por padrão, basta ligar `kafka_authentication_methods.sasl`; SASL sem TLS não é suportado ([parâmetros do gratuito](https://aiven.io/docs/products/kafka/reference/advanced-params-free-tier)). Conferido em 2026-12-12.

- SnapStart (conferido em 2026-12-20, [docs](https://docs.aws.amazon.com/lambda/latest/dg/snapstart.html)): **sem custo extra em Java** (Python e .NET pagam cache e restauração). Só em **versão publicada ou alias**, nunca no `$LATEST`: no Terraform, `publish = true` + alias, e API Gateway e Cognito apontam para o alias. Não suporta provisioned concurrency, EFS, S3 Files nem armazenamento temporário acima de 512 MB; arm64 não citado na página (conferir antes de usar Graviton). Cuidados de código: nada único gerado na inicialização (é clonado) e reconectar Postgres/Kafka depois de restaurar (ganchos CRaC); priming opcional.
- Gatilhos do Cognito ([docs](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-working-with-lambda-triggers.html)): precisam responder em **5 segundos**, prazo fixo; sem resposta, o login falha. Por isso o **Pre sign-up é Java puro e enxuto** (sem Spring, só consulta a tabela de convites) **e** usa SnapStart. Na API (Spring Boot), SnapStart é obrigatório; nos workers em lote, opcional.

Evitar sempre: MSK, EKS, NAT Gateway, ALB, RDS, logs sem retenção, SMS no Cognito.

### Travas de custo e segurança
- Budgets (criados em 2026-12-20): `conta-gasto-zero` (template Zero spend, alerta real > US$ 0,01) e `conta-mensal-usd5` (limite US$ 5, alertas do template: 85% real, 100% real, 100% previsto). Cost Anomaly Detection pelo monitor gerenciado `Default-Services-Monitor` (a AWS não permite um segundo monitor de serviços), assinatura com resumo diário a partir de US$ 2 e 40% acima do esperado. Alertas de uso do plano gratuito ligados.
- Limite de requisições no API Gateway; limite de execuções simultâneas por Lambda.
- Upload de currículo por URL assinada do S3 com tamanho máximo.
- Funil de custo de IA: preferências (sem IA) → semelhança no pgvector → LLM só nas N melhores por usuário/dia.
- Gemini no **pré-pago**: conta como serviço pago, então o Google **não** usa prompts e respostas para melhorar produtos ([termos](https://aistudio.google.com/docs/terms)), e o currículo pode ir para a API. O saldo é o teto: zerou, a API para (erro 429/402) e nada é cobrado além ([cobrança](https://ai.google.dev/gemini-api/docs/billing), [prepay](https://blog.google/innovation-and-ai/technology/developers-tools/prepay-gemini-api/)). **Recarga automática desligada.** Projeto e chave próprios para o radar, para separar o gasto. O avaliador trata 429/402 como "avaliação adiada" (volta para a fila), não como erro. Minimizar dados mesmo assim: mandar trechos do perfil, não o currículo inteiro com contato.
- MFA no root, nenhuma chave de acesso guardada, deploy por OIDC.
- LGPD: política de privacidade e exclusão de conta com todos os dados.

### ADRs já decididos
1. **Kafka como barramento de eventos.** SNS + SQS ou EventBridge resolveriam neste volume; Kafka escolhido pelo padrão de vários consumidores e pelo objetivo de aprendizado. Revisar em produção.
2. **S3 como fonte da verdade do bruto**, independente da retenção do Kafka.
3. **Sem EC2 / máquina ligada.** Tendência de lacunas por contagem diária no Postgres; Kafka Streams só como estudo local.
4. **Acesso por convite** (Pre sign-up) em vez de cadastro aberto.
5. **Neon fora da AWS** para o banco, por custo.
6. **Parameter Store por padrão** para configuração e segredos; Secrets Manager só quando um serviço exige (senha do Kafka no gatilho do Lambda) ou quando precisar de rotação automática.
7. **O radar nunca envia candidatura.** Sem ninguém conferindo, enviaria em nome de outras pessoas; os sites proíbem automação e bloqueiam contas; navegador headless no Lambda é caro e frágil. O radar prepara o material e entrega o link; o usuário envia e marca no tracker.
8. **i18n nativo do Angular, pt-BR (origem) + inglês** (2026-12-20, ADR 0008 no repo): o idioma escolhido pelo usuário governa interface, Ariadne, Telegram e currículo. O build gera `/pt-BR/` e `/en/`; a escolha da inicial (ex.: CloudFront Function pelo idioma do navegador) fica para a fase F.

### Decisões de começo de código (2026-12-12)
| Tema | Decisão | Por quê |
|---|---|---|
| Java | **Java 25 (LTS)** no Lambda, com SnapStart | Lambda tem o runtime `java25` desde 2025-11-14, com SnapStart nas regiões suportadas (us-east-1 incluída) ([anúncio](https://aws.amazon.com/about-aws/whats-new/2025/11/aws-lambda-java-25), [blog](https://aws.amazon.com/blogs/compute/aws-lambda-now-supports-java-25)) |
| Região | **us-east-1**; Neon na mesma região | mais barata, todos os serviços; certificado do CloudFront fica lá |
| Ambientes | **Só produção + local** (Testcontainers) | segundo ambiente na nuvem dobra a configuração sem ganho |
| Primeira fonte (marco 1) | Uma fonte com API pública e JSON estável, escolhida no marco 1 | |
| Licença | **MIT** | padrão para portfólio público |
| Build | **Maven** | mais simples e comum no mercado; Kotlin fica para outro projeto |
| Versões | **Java 25, Spring Boot 4, Angular na versão mais atual** ao começar | |
| Repositório | **Monorepo**: `front/`, `api/`, `workers/`, `common/`, `infra/`, `specs/`, `docs/`, `design/` | um PR muda front, back e infra juntos; agentes enxergam tudo; uma integração com o Linear |
| Back-end | **Java em tudo**; **Spring Boot só na API**; workers em Java puro (`aws-lambda-java-core`, HTTP, JDBC, cliente Kafka) | um modelo de domínio compartilhado (`common/`: `Job`, hash, eventos); uma pilha de build e testes; cliente Kafka de referência; Spring onde resolve (Security, JPA, OAuth2), Java puro onde a função é pequena. Partida a frio e memória cabem na cota gratuita |
| Módulos Maven | `common/`, `api/`, `workers/coletor-*`, `workers/normalizador`, `workers/avaliador`, `workers/notificador` (multi-módulo com POM pai) | |
| Design system | Família com o Poente: mesmos nomes de tokens, tipografia, regras e ícones; paleta, direção visual e componentes (Angular) próprios; tudo em arquivo no repo | consistência entre projetos sem reciclar o visual; agnóstico de agente |
| Protótipos de tela (2026-12-20) | **Desenhar no código**: pasta `design/` na raiz, o "Figma local": uma tela por arquivo em HTML + CSS puro, dados falsos em `design/mock/`, galeria em `design/index.html`. Importa o mesmo `tokens.css` do `front/` (nunca copia); sem framework nem build; fora do deploy, do CI e do Sonar. Protótipo é referência, não contrato: depois que a tela existe em Angular, o componente é que vale. Mock realista (títulos longos, empresa sem logo, lista vazia) | Figma descartado: o MCP oficial no plano Starter tem ~6 chamadas/mês na [documentação](https://developers.figma.com/docs/figma-mcp-server/plans-access-and-permissions) (20 segundo o suporte no fórum), e uma tela gasta dezenas; uso real só com assento pago. Penpot (open source, [MCP oficial gratuito](https://help.penpot.app/mcp/), ainda experimental) fica como opção se um dia fizer falta um canvas. Fonte da verdade continua no repo, uma só |
| Idioma (2026-12-20) | **Código e commits em inglês** (`Job`, `JobEvaluated`, tópicos `jobs.discovered`...; Conventional Commits). **README bilíngue, inglês primeiro.** **Specs, ADRs, `AGENTS.md` e documentos internos em pt-BR.** Os diagramas deste plano continuam em português como visão conceitual; os nomes reais seguem o código | código em inglês é o padrão do mercado e do portfólio público; pt-BR onde você pensa e decide melhor |
| Testes do front (2026-12-20) | **O padrão do `ng new`** da versão atual para testes unitários (conferir qual é ao criar; não trocar); **Playwright** para ponta a ponta a partir do marco 1 | seguir o padrão do framework evita manutenção; Playwright é o mais pedido em vagas |
| Resultado da fase B (2026-12-20) | Repo [Brendhon/rumo](https://github.com/Brendhon/rumo) público, MIT, commits com e-mail `noreply`. Angular 22 (zoneless) + Tailwind 4; runner padrão confirmado: **Vitest**; Maven 3.10 com Maven Wrapper (checksum); Spec Kit 1.5.1 (`claude` padrão + `codex` + `agy`), constituição v1.0.0; **paleta "Carta Noturna", só tema escuro** (acento índigo, cores de status testadas em WCAG AA e daltonismo); **Chrome DevTools MCP como navegador padrão** dos agentes no projeto (Orca como alternativa). Registro detalhado nas notas privadas (`notas/`) | |

**Decisões que ficam para o marco em que aparecem:**
- Marco 1: primeira fonte de vagas; como o Spring roda no Lambda (`aws-serverless-java-container` × Spring Cloud Function); conexão do Lambda com o Neon pelo pooler.
- Marco 2: quem consome o tópico de vagas decididas (hoje sem consumidor desenhado).
- Marco 3: como ligar uma conta do Rumo a um chat do Telegram.
- Marco 4: modelo de embeddings e dimensão do vetor; Langfuse na nuvem gratuita × hospedado; gabarito dos evals.

## 3. Processo (harness)
Princípio: **não amarrar em um agente.** Claude Code, Antigravity e Codex escrevem código no mesmo repo; o agente é escolhido por tarefa. Quem revisa é outra sessão, com contexto novo e prompt de revisão. A IA nunca faz merge.

```
Ideia → issue no Linear → spec no repo → implementação por um agente numa branch
     → PR → verificações automáticas + revisão por IA → sua aprovação e merge
     → deploy automático → observação (logs, evals, métricas do processo)
```

1. **Planejamento: Linear (gratuito).** Conferido em [linear.app/pricing](https://linear.app/pricing) e [docs](https://linear.app/docs/billing-and-plans):
   - 250 issues (ao passar, não cria novas), 2 equipes, membros ilimitados, uploads de 10 MB;
   - inclui issues, projetos, ciclos, iniciativas, triagem, API, webhooks e MCP;
   - a integração com o GitHub não tem restrição de plano na [documentação](https://linear.app/docs/github): branch com o id da issue, "In Progress" ao abrir o PR, "Done" no merge, palavras como `fixes`;
   - o agente de código do próprio Linear e as automações exigem créditos pré-pagos (sem créditos inclusos; uso opcional);
   - Issues arquivadas: a documentação oficial não diz para o limite de 250; no limite dos planos pagos, arquivadas não contam ([doc](https://linear.app/docs/team-issue-limit)). Na prática, arquivar as concluídas libera espaço; confirmar no uso.
   - Delegar ao Codex funciona no gratuito, exigindo ChatGPT pago ([Codex no Linear](https://developers.openai.com/codex/integrations/linear)). O agente do próprio Linear existe no gratuito, mas gasta créditos de IA. Regras de triagem automáticas só no Business.
   - **Worker local do Linear** (`linear-local-coding-worker`, roda como serviço em segundo plano): o Linear delega a issue e o agente roda **na sua máquina**, com a **assinatura do próprio agente** (Claude Code, Codex e Antigravity reconhecidos). Tem aprovação de mudanças (`confirm`). Diferente das "coding sessions" na nuvem, que gastam créditos de IA e são só dos planos Basic em diante ([changelog](https://linear.app/changelog/2026-06-11-coding-sessions)). Validar no marco 0 com uma issue de teste no plano gratuito.
   - **Segurança:** o texto da issue vira prompt de um agente na sua máquina. Só você escreve issues no workspace; **não** ligar a sincronização de issues do GitHub (repo público: um estranho abriria uma issue que viraria tarefa do agente). Pasta de trabalho do worker restrita ao repo do radar.

   Uso: um projeto por marco, sem ciclos (desligados em 2026-12-20; dá para ligar depois), issues do tamanho de uma funcionalidade.
2. **Especificação: GitHub Spec Kit.** `spec.md`, `plan.md` e `tasks.md` por funcionalidade, versionados. Suporta os três: chaves `claude`, `codex` e `agy` (Antigravity), mais `generic`. Um projeto pode ter várias integrações (`specify integration install <chave>`), com uma padrão; combinações não marcadas como seguras pedem `--force` ([integrações](https://github.github.io/spec-kit/integrations/index.html)).
3. **Instruções agnósticas:** `AGENTS.md` como fonte única, skills em `.agents/skills/` (com symlink `.claude/skills`), como nos outros projetos do autor. Skill oficial do draw.io copiada para o repo (Apache-2.0).
4. **Implementação:** uma branch/worktree por issue, por dois caminhos (decidido em 2026-12-12):
   - **Nova, complexa ou de aprendizado** (primeira vez com Kafka, Terraform, Spring Security, pgvector; depuração; marco 0): **Orca/terminal**, acompanhando cada passo. O agente lê a issue e a spec pelo **MCP do Linear** e comenta o que fez.
   - **Simples e repetida** (padrão já dominado, spec fechada, critério de aceite claro: nova fonte de vagas, endpoint parecido, ajuste de teste): **delegar no Linear**, e o worker local roda o agente; você revisa o PR.
   - Na dúvida, Orca. Com o tempo o peso passa do Orca para o Linear.
   - **Tela nova:** antes de implementar, o modelo forte gera o protótipo em `design/telas/<tela>.html` a partir da spec e dos tokens; você ajusta no navegador até aprovar; a implementação em Angular usa spec + protótipo como referência. Na revisão do PR, comparar captura do protótipo com a da tela real.
   - **Modelo por tarefa** (decidido em 2026-12-20): a qualidade vem mais da spec e do design system do que do modelo; o modelo caro fica onde o raciocínio pesa.
     - planejar, especificar, ADR, protótipo de tela nova, depuração difícil: **o modelo mais forte** disponível;
     - implementar tarefa bem especificada (spec fechada, protótipo aprovado): **modelo mais barato e rápido**;
     - revisar: **outra sessão, contexto novo** (item 5);
     - simples e repetida: o mais barato, ou delegada ao worker do Linear.
     - Nomes de modelos concretos entram depois de conferidos; medir no teste comparativo do marco 0 (G4) e nas métricas de retrabalho.
   - **Skill `ship-feature`** (decidido em 2026-12-20, depois da fase B): no papel da `ship-task` do Poente, com Linear no lugar do Notion e os artefatos do Spec Kit no lugar do plano no chat. Na primeira funcionalidade do marco 1, as etapas do Spec Kit rodam uma a uma, para aprender; depois o roteiro vira a skill. Três fases:
     - **Planejar** (sessão principal, modelo mais forte): issue do Linear → `speckit-specify` → `speckit-clarify` → protótipo em `design/telas` se houver tela → `speckit-plan` com sua aprovação → `speckit-tasks` → `speckit-analyze`.
     - **Implementar delegado:** por grupo de tarefas, um worker em worktree separada com modelo mais barato, tendo o `tasks.md` como contrato. Mecanismo trocável, nesta ordem: workers do Orca (quando no Orca), worker local do Linear, passo manual com `git worktree`. Paralelo só com tarefas `[P]` em pastas disjuntas e contratos fechados; cada worker roda o próprio gate.
     - **Fechar com contexto novo:** gate completo, `browser-check`, revisão contra spec e plano, commit e PR com sua aprovação.
     - Medir retrabalho por modelo e agente, junto com o G4. Testar se o campo `integration` por passo do workflow do Spec Kit permite planejar com um agente e implementar com outro.
     - `speckit-plan` e `speckit-tasks` não rodam na spec do marco 0; o primeiro ciclo completo é no marco 1.
5. **Revisão por IA:** decidido em 2026-12-12.
   - **Um fluxo só, em todo PR**, não importa qual agente escreveu:
     - **Claude Code (revisor principal):** GitHub Action `anthropics/claude-code-action` com `CLAUDE_CODE_OAUTH_TOKEN` (`claude setup-token`), só em PRs do dono (`author_association == 'OWNER'`), fora de rascunho, nunca com `pull_request_target`, permissões mínimas, prompt revisando contra `AGENTS.md` e specs. Roda uma vez quando o PR fica pronto; para revisar de novo, rótulo `review`. Gasta a mesma cota do Claude no terminal; se apertar, rodar só com o rótulo `review`.
     - **CodeRabbit (adiado em 2026-12-22, reavaliar na G3):** o marco 0 usa só o Claude, para aprender com workflow e prompt próprios e evitar comentários repetidos. Entra se a cota apertar ou se bugs passarem pela revisão. Precisa ignorar PRs de bots, senão as conversas abertas travam o automerge do Renovate. Gratuito em repositório público; resumo, passo a passo e comentários na linha; usa vários modelos (inclusive GPT e Claude), sem escolha. Com menos de 10 estrelas, pedir com `@coderabbitai review`. Se virar ruído, desligar.
   - **A revisão por IA não bloqueia o merge** (decidido na fase B): checks obrigatórios são só os determinísticos; os comentários da IA são avaliados por você.
   - **Regra:** o que mais vale é verificação determinística (testes, Sonar, CodeQL) e revisor com **contexto novo** e prompt de revisão; modelo diferente do autor ajuda, mas é o ganho menor.
   - O Gemini Code Assist para pessoas físicas no GitHub foi desligado em 2026-07-17 ([aviso](https://developers.google.com/gemini-code-assist/docs/deprecations/consumer-code-review)).
   - Enquanto houver Codex disponível, ele entra no teste comparativo do marco 0 (retrabalho, comentários aceitos, limite atingido).
   - CodeRabbit em código aberto: recursos pagos sem assinatura, com limite próprio que varia com a popularidade do projeto, sem número publicado ([planos](https://docs.coderabbit.ai/management/plans)).
   - Token do `claude setup-token`: vale **1 ano** (documentação oficial); renovar antes de vencer. Há relatos de erro 401 em alguns casos.
6. **Verificações no PR (GitHub Actions, gratuito em repo público):**

   | Verificação | Quando |
   |---|---|
   | build, testes (Testcontainers), lint, cobertura (JaCoCo) | sempre |
   | SonarQube Cloud, CodeQL, Renovate | sempre |
   | `terraform plan` comentado + Infracost | muda `infra/` |
   | evals Promptfoo (gabarito: suas decisões aprovar/descartar) | muda prompt ou código de IA |
   | diagrama atualizado | muda infra ou eventos |
7. **Detecção de drift agendada:** GitHub Actions diário (`schedule`) roda `terraform plan -refresh-only -detailed-exitcode -lock=false` com um papel OIDC somente leitura. Código de saída 2 (houve drift) → abre ou atualiza uma issue no Linear (triagem) e avisa no Telegram, só com a lista de recursos afetados (o repo é público: nunca publicar o plano inteiro nem em issue nem no log). Custo ~0.
8. **Merge e deploy:** trunk-based, `main` protegida, squash, Conventional Commits, release-please.
   - **Dependências (Renovate), decidido em 2026-12-21:** PRs semanais agrupados por ecossistema (npm, Maven, actions), só versões publicadas há 3 dias ou mais, alerta de vulnerabilidade a qualquer hora.
     - Patch e minor: automerge nativo do GitHub, ligado junto com a D6 (antes disso o merge não esperaria os checks). É uma regra determinística, não um agente; a regra "a IA nunca faz merge" continua valendo.
     - Major: PR próprio com o rótulo `major`, nunca automático. Um workflow cria a issue no Linear e liga o PR a ela; o merge é seu.
     - Nenhum agente decide merge lendo changelog: notas de versão são texto de terceiros (risco de injeção de prompt). Ideia para a fase E: um agente analisa a major e escreve o plano de migração na issue, sem merge. Deploy por GitHub Actions + OIDC; `terraform apply` com aprovação no ambiente de produção.
9. **Documentação:** ADRs; diagramas como código (Mermaid no README; `.drawio.svg` para a visão AWS). Gerados pelo CI quando der: DER do Flyway (`tbls`), eventos do AsyncAPI.
10. **Observação:** CloudWatch (retenção 7 dias), Langfuse para chamadas de IA, placar dos evals por execução, métricas do processo (PRs por agente, comentários de revisão aceitos, retrabalho), retrospectiva curta por marco.

## 4. Marcos (sem prazo; um de cada vez)
Cada marco termina com algo funcionando no ar, um ADR ou mais, e material para um post (projeto de estudo, foco em recrutadores).

| # | Marco | Entrega | O que aprende |
|---|---|---|---|
| 0 | **Fundação** | conta AWS saneada (MFA, Budgets, usuário sem root), repo público, `AGENTS.md`, Linear + GitHub, Spec Kit, CI base, revisores, proteção da `main`, Terraform com estado no S3, OIDC | IAM, estado do Terraform, OIDC, montar o harness |
| 1 | **Primeira fatia ponta a ponta** | 1 fonte → Lambda → S3 → SQS → normalizador → Postgres; API e front listando vagas públicas; deploy automático; primeiro ciclo completo do Spec Kit, que vira a skill `ship-feature` | Lambda, S3, SQS/DLQ, API Gateway, CloudFront, Spring no Lambda |
| 2 | **Kafka** | normalizador publica; consumidores; consumidor que ignora repetidas; DLQ; mais fontes | partições, grupos, offsets, entrega pelo menos uma vez |
| 3 | **Acesso** | Cognito + Google, convites, Pre sign-up, papéis, isolamento por usuário (RLS), modo demonstração | Spring Security, OAuth2, RLS, LGPD |
| 4 | **IA** | perfil por usuário, embeddings, pgvector, nota com motivo citado, funil de custo, evals no CI, Langfuse | RAG, banco vetorial, evals com gabarito real |
| 5 | **Uso diário** | Telegram com botões e webhook, decisões, tracker de candidaturas, lacunas e tendência de 7 e 30 dias | webhooks, eventos de decisão, máquina de estados, SQL de janelas |
| 6 | **Currículo sob medida** | currículo base, sugestões com diff e citação, modelos HTML/CSS, PDF pelo navegador, evals de honestidade e tom | RAG com citação, guardrails, evals, impressão com CSS |
| 7 | **Extras** | carta e respostas, chat auxiliar, Kafka Streams local, k3d + Helm, teste de carga k6 | conforme interesse |

Marco 0 detalhado em `docs/marcos/marco-0.md` (spec em `specs/001-marco-0-fundacao/`).

O marco 1 só exibe vagas públicas, sem dado pessoal; o login entra (marco 3) antes de qualquer perfil (marco 4).

## 5. Pendências do projeto
- [ ] Plano gratuito da AWS: libera só "serviços selecionados" (mais de 90); a AWS não publica a lista por serviço nas páginas conferidas. Bloqueia Savings Plans, Reserved Instances e parte do Marketplace. Confirmar no marco 0, criando cada serviço pelo Terraform; se algum for bloqueado, avaliar upgrade.
- [x] Nome do projeto: **Rumo**. Assistente de IA: **Ariadne** (deu o fio para sair do labirinto, mas quem caminha é a pessoa: orienta sem decidir).
- [ ] Domínio próprio (opcional).
