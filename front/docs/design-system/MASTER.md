# Design system do Rumo — especificação mestre

Fonte da verdade visual e de UX do Rumo, para o app em `front/` e os protótipos em `design/`. Toda tarefa de interface lê este arquivo antes de criar tela ou componente. Os valores moram em [`front/src/styles/tokens.css`](../../src/styles/tokens.css); aqui ficam os papéis e as regras. Uma tela que precise fugir das regras ganha `front/docs/design-system/pages/<tela>.md`, que vale só para ela.

É da mesma família do design system do Poente: mesmos nomes de tokens semânticos, tipografia, ritmo de espaçamento, regra de contraste e ícones. A paleta, a direção visual e os componentes são próprios.

## 1. Direção visual

- **Estética: "Carta Noturna".** Superfícies de tinta azul-marinho, como uma carta náutica à noite, bordas de `1px` discretas e hierarquia firme. O acento índigo é "o fio de Ariadne": marca o caminho (ação principal, navegação ativa, foco), nunca decora.
- **Painel denso.** O Rumo mostra tabelas de vagas, filtros, notas, estados do tracker e diff de currículo. Densidade vem de tipografia compacta e alinhamento, não de cor: a cor fica para status.
- **Só tema escuro.** Tudo usa tokens semânticos, então um tema claro futuro troca valores no `tokens.css`, sem reescrever telas.
- **Tipografia e ícones:** `Lora` (títulos e marca), `Plus Jakarta Sans` (interface e texto), mono do sistema (diff e trechos técnicos), ícones `lucide-angular` e nada mais. Emoji nunca é ícone de interface.

## 2. Tokens de cor

Use sempre o token semântico (`--color-*`); as primitivas (`--rumo-*`) só existem dentro do `tokens.css`. Todo par texto/fundo abaixo atende WCAG AA (texto ≥ 4,5:1; borda de controle ≥ 3:1) sobre os três fundos e sobre o próprio fundo suave (`-soft`); a skill `design-system` confere isso (`check-contrast.cjs`).

| Token | Papel |
|---|---|
| `--color-bg-canvas` | fundo da página |
| `--color-bg-surface` | cards, painéis, tabelas, gavetas, diálogos |
| `--color-bg-elevated` | inputs, hover de linha, popovers |
| `--color-border-subtle` | separadores de `1px` entre seções e linhas |
| `--color-border-strong` | bordas de input e hover de controles |
| `--color-text-primary` | títulos, texto principal, rótulos ativos |
| `--color-text-secondary` | metadados, ajuda, ícones secundários |
| `--color-accent-solid` | preenchimento do botão principal (com `--color-accent-foreground`) |
| `--color-accent-hover` | hover do botão principal |
| `--color-accent-foreground` | texto e ícone sobre o acento |
| `--color-accent-text` | links, destaques de texto, anel de foco |
| `--color-accent-soft` | aba, filtro e item de menu ativos |
| `--color-success` / `-soft` | oferta, nota alta, linha adicionada |
| `--color-warning` / `-soft` | entrevista, nota média, avisos |
| `--color-danger` / `-soft` | recusada, erro de validação, linha removida |
| `--color-danger-solid` + `--color-danger-foreground` | botão destrutivo (texto branco) |
| `--color-info` / `-soft` | candidatei, avisos informativos |
| `--color-highlight` / `-soft` | aprovada |
| `--color-neutral` / `-soft` | descartada, nota baixa, estados encerrados sem erro |

No Angular, as classes do Tailwind têm os mesmos nomes dos tokens, sem o prefixo `--color-` (`bg-bg-surface`, `text-text-secondary`, `text-warning`, `bg-warning-soft`); o `front/src/styles.css` liga cada classe ao token e remove a paleta padrão do Tailwind, então cor fora do design system não existe. Raios, fontes, tamanhos de texto e entrelinhas seguem a mesma ligação.

Regras:
- **O acento nunca é cor de status.** Na deuteranopia, o índigo do acento fica perto do azul de `info`; status usa só os tokens de status.
- **Botão de acento sempre com texto escuro** (`--color-accent-foreground`); texto branco sobre o acento reprova o contraste.
- **Cor nunca sozinha.** Todo status tem ícone e rótulo em pt-BR; quem não distingue cores, ou usa leitor de tela, entende pelo texto.
- **As cores de status foram escolhidas para continuar distintas em deuteranopia, protanopia e tritanopia.** Antes de trocar ou acrescentar uma, rode o `check-contrast.cjs` (seção 6).

### Estados da candidatura (tracker)

| Estado | Rótulo | Token | Ícone (`lucide-angular`) |
|---|---|---|---|
| nova (aguardando decisão) | Nova | sem cor de status (`--color-text-secondary`) | `Inbox` |
| aprovada | Aprovada | `--color-status-approved` | `BookmarkCheck` |
| candidatou-se | Candidatei | `--color-status-applied` | `Send` |
| entrevista | Entrevista | `--color-status-interview` | `CalendarClock` |
| oferta | Oferta | `--color-status-offer` | `BadgeCheck` |
| recusada | Recusada | `--color-status-rejected` | `CircleX` |
| descartada | Descartada | `--color-status-discarded` | `Archive` |

O badge usa a cor do estado no texto e no ícone e o `-soft` correspondente no fundo.

### Nota da vaga

`--color-score-high`, `--color-score-medium` e `--color-score-low`, sempre com o número visível. Nota baixa é neutra, não vermelha: não é erro, só não combina. Os limites de cada faixa são regra de produto e moram na spec da avaliação.

### Diff de currículo

Linha adicionada: `--color-diff-added` com fundo `--color-diff-added-soft` e prefixo `+`. Linha removida: `--color-diff-removed` com fundo `--color-diff-removed-soft`, prefixo `−` e texto riscado. O prefixo e o risco garantem a leitura sem cor.

## 3. Tipografia, layout e movimento

### Escala
- **Marca e título da página (`h1`):** `--font-display`, `--font-size-2xl` no celular e `--font-size-3xl` a partir de tablet, semibold; herói até `--font-size-display`.
- **Seção, diálogo (`h2`):** `--font-display`, `--font-size-lg` a `--font-size-xl`, semibold.
- **Título de card (`h3`):** `--font-sans`, `--font-size-base`, medium.
- **Texto e células de tabela:** `--font-sans`, `--font-size-sm`.
- **Legenda, metadado, badge:** `--font-sans`, `--font-size-xs`, medium.
- **Números** (notas, datas, salários, contagens): `font-variant-numeric: tabular-nums`, para as colunas alinharem.
- **Diff e trechos técnicos:** `--font-mono`.
- Níveis de título em sequência (`h1 → h2 → h3`); texto longo limitado a `--size-container-prose`.

### Layout, espaçamento e camadas
- **Ritmo de 4/8px:** só os tokens `--space-*`.
- **Breakpoints:** `30rem` (celular estreito), `48rem` (tablet), `64rem` (desktop), sempre em `min-width`/`max-width` com esses valores literais: `var(--...)` não funciona dentro de `@media`.
- **Contêiner do painel:** até `--size-container-app`, com margem lateral `--space-4` no celular e `--space-8` no desktop.
- **Tabela densa:** linhas de `--size-row-compact` no desktop; no celular, a tabela vira lista de cards e todo controle tem pelo menos `--size-touch-target`.
- **Raios:** `--radius-md` (inputs e botões), `--radius-lg` (cards e banners), `--radius-xl` (diálogos e gavetas), `--radius-full` (badges e avatares).
- **Camadas:** `--z-sticky` (cabeçalho e cabeçalho de tabela fixos), `--z-floating`, `--z-drawer`, `--z-modal` (com véu), `--z-toast`.
- **Movimento:** `--duration-fast` a `--duration-normal`, só em `color`, `background-color`, `border-color`, `opacity` e `transform`; nunca animar largura, altura ou posição. Respeitar `prefers-reduced-motion`.

## 4. Componentes

Componentes em Angular, próprios do Rumo (os do Poente são React e não se reaproveitam). Componente reutilizável entre funcionalidades vai para a pasta compartilhada do app; o que só uma funcionalidade usa fica nela até ser preciso em outra. Componente com teclado, foco preso, ARIA ou camadas difíceis de acertar à mão (diálogo, gaveta, menu, tooltip, abas) usa as primitivas do Angular CDK em vez de implementação própria.

## 5. Invariantes de UX e acessibilidade

- **Idiomas:** todo texto visível (inclusive `aria-label`, `title`, `alt` e o `<meta name="description">`) é marcado para tradução com ID fixo e tem versão em pt-BR e inglês (ADR 0008). Nunca monte frase concatenando pedaços traduzidos: a ordem das palavras muda entre idiomas; use uma mensagem só com marcadores. Datas, números e moedas formatados pelo idioma ativo (pipes `date`, `number`, `currency`), nunca à mão. O layout aguenta textos mais longos: o inglês costuma ser mais curto que o português, outros idiomas não.

Confira toda mudança de interface antes da skill `browser-check`:

- **Toque e teclado:** controles com no mínimo `--size-touch-target` no celular (390×844), ordem de Tab lógica e anel de foco visível (`--focus-ring`).
- **Ícones e rótulos:** ícone decorativo ao lado de texto leva `aria-hidden="true"`; botão só com ícone tem `aria-label` em pt-BR (e `aria-expanded` / `aria-pressed` quando tem estado).
- **Formulários:** todo input com `<label>`; erro anunciado com `role="alert"` ou `aria-live="polite"`; ação destrutiva pede confirmação num diálogo do app (nunca `window.confirm`); botão assíncrono desabilita e mostra progresso.
- **Ordem das ações:** secundária primeiro, principal por último, alinhadas à direita; no celular, a principal fica em cima.
- **Quatro estados de lista:** carregando (esqueleto, sem pular layout), erro com "Tentar de novo", vazio com a ação principal, e "nenhum resultado para os filtros" com "Limpar filtros", distinto do vazio.
- **Celular:** nenhuma rolagem horizontal da página (`scrollWidth <= innerWidth`) em 390×844; cabeçalhos fixos nunca cobrem o campo em foco.

## 6. Como mudar este design system

1. Mude o valor no `tokens.css` (nunca no componente) e o papel aqui, no mesmo commit.
2. Rode `node .agents/skills/design-system/scripts/check-contrast.cjs` na raiz do repo: ele reprova qualquer par abaixo do AA e cores de status próximas demais em deuteranopia, protanopia ou tritanopia. Papel de cor novo entra nas listas do script.
3. Abra os protótipos de `design/` e o app no navegador (skill `browser-check`), porque os dois leem o mesmo `tokens.css`.
