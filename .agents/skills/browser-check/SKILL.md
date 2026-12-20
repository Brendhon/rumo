---
name: browser-check
description: >-
  Confere no navegador, pelo MCP chrome-devtools, as telas do Rumo tocadas por uma mudança (app
  Angular local ou protótipo em design/): fluxo clicando, erros no console, acessibilidade, layout
  no celular e desempenho. Use sempre que a mudança aparecer na tela, ou quando ele pedir para
  testar no navegador, tirar captura ou conferir acessibilidade e responsividade.
---

# Checagem no navegador

## Qual navegador
1. **MCP `chrome-devtools`: o padrão.** Chrome isolado (perfil temporário, sem as sessões pessoais dele), com trace de desempenho, Lighthouse e emulação de dispositivo nativos. O Claude Code lê a configuração do `.mcp.json` da raiz; Codex e Antigravity não têm configuração de projeto, então o servidor precisa estar na configuração do usuário com os mesmos argumentos do `.mcp.json`.
2. Sem ele, o navegador embutido do Orca (CLI `orca`): serve para ver a página, clicar e capturar, mas não tem trace nem Lighthouse; os passos 3 e 5 abaixo ficam como "não verificado". Aba nova, sem fechar nem mexer nas abas dele.
3. Nenhum disponível: registre a checagem como **não verificada**, com o motivo. Nunca pule em silêncio.

## O que abrir
- **App Angular:** o servidor de desenvolvimento de `front/` (scripts do `package.json`).
- **Protótipos de `design/`:** sirva a **raiz do repo** com um servidor estático (`python3 -m http.server` na raiz) e abra `/design/`. Servir só `design/` quebra o import relativo do `tokens.css` de `front/`, e abrir por `file://` pode bloquear recursos.

## Regras
- Navegue clicando a partir da página inicial. URL digitada só para a raiz ou quando não há caminho por clique, e diga por quê no relatório.
- Depois de cada clique, espere um texto visível da tela de destino antes de capturar.
- Estrutura por snapshot de acessibilidade/DOM; visual por captura de tela.
- Não rode junto com um gate pesado (skill [gate](../gate/SKILL.md)).
- Nunca digite senha real; login, 2FA ou captcha: pare e avise.
- Capturas, traces e gravações vão para uma pasta temporária fora do repo, nunca para a raiz.
- Requisições de rede mostram cabeçalhos `Authorization` em texto puro: nunca cole em chat, docs ou commit.

## Por tela tocada
1. **Funcional:** os fluxos da mudança, clicando.
2. **Console:** erros e avisos depois dos fluxos. Os que a mudança criou, corrija; os que já existiam, relate à parte.
3. **Acessibilidade:** auditoria (Lighthouse, modo snapshot) no desktop; corrija toda falha causada pelo código tocado. Contraste mínimo WCAG AA (regra do design system em `front/docs/design-system/MASTER.md`).
4. **Celular:** emule viewport de toque (ex.: 390x844, DPR 3), capture, confira em JS que `document.documentElement.scrollWidth <= window.innerWidth` e que toda ação principal continua alcançável. Use emulação de dispositivo, não redimensionar a janela; volte ao desktop depois.
5. **Desempenho** (app Angular): trace de recarga no desktop, com LCP, CLS e o que for acionável; compare com uma tela não tocada na mesma sessão, não com limites de produção.

Se o navegador não tiver um dos passos (trace, Lighthouse), registre em "não verificado".

## Relatório
Uma tabela, uma linha por tela: funcional, erros no console, LCP/CLS, acessibilidade (desktop/celular), layout no celular, não verificado (por quê). Embaixo, o que ainda precisa ser corrigido.
