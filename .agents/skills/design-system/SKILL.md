---
name: design-system
description: >-
  Cria, muda e confere os tokens de design do Rumo (cores, tipografia, espaçamento, raios, camadas,
  movimento) e o uso deles no app e nos protótipos. Use ao mudar o tokens.css ou o MASTER.md do
  design system, ao escolher cores de status, ao criar componente ou tela, ou quando pedirem para
  conferir contraste, acessibilidade de cores ou valores fixos no código.
---

# Design system

A fonte da verdade é [`front/docs/design-system/MASTER.md`](../../../front/docs/design-system/MASTER.md) (papéis e regras) + [`front/src/styles/tokens.css`](../../../front/src/styles/tokens.css) (valores). Leia o MASTER.md antes de qualquer tela ou componente.

## Regras
- Valor novo ou alterado entra no `tokens.css` e o papel no MASTER.md, no mesmo commit. Componente e protótipo nunca têm cor, medida ou fonte fixas: só `var(--...)` de token semântico. As primitivas `--rumo-*` só aparecem dentro do `tokens.css`.
- Protótipos de `design/` importam o `tokens.css` do `front/` por caminho relativo; nunca copiam tokens.
- Não crie um JSON de tokens para gerar o CSS: o `tokens.css` é a única fonte, e uma segunda divergiria.
- Mesmos nomes de tokens semânticos do Poente; ao precisar de um papel novo, prefira um nome que caberia nos dois projetos.

## Verificações (da raiz do repo)

```bash
node .agents/skills/design-system/scripts/check-contrast.cjs
node .agents/skills/design-system/scripts/validate-tokens.cjs --dir front/src
node .agents/skills/design-system/scripts/validate-tokens.cjs --dir design
```

- `check-contrast.cjs` lê o `tokens.css` e reprova par texto/fundo abaixo do WCAG AA (4,5:1 texto; 3:1 borda de controle) e cores de status próximas demais em deuteranopia, protanopia ou tritanopia. Toda mudança de cor passa por ele. Ao criar um papel de cor novo, inclua o par nas listas do script.
- `validate-tokens.cjs` aponta cores e medidas fixas no código. Ele não entende contexto: confira cada achado e corrija os que deveriam ser token, sem forçar token onde o valor é legítimo (por exemplo, `1px` de borda).

## Referências
- [Arquitetura de tokens em camadas](references/token-architecture.md): primitivo → semântico → componente. O Rumo usa primitivo e semântico; token de componente só quando um componente precisar de um ajuste próprio.
- [Estados e variantes](references/states-and-variants.md): hover, foco, ativo, desabilitado, carregando.

Origem e licença das partes copiadas: [NOTICE](NOTICE).
