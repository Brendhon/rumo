---
name: commit
description: >-
  Divide as mudanças do Rumo em commits por responsabilidade, em Conventional Commits e inglês, e
  só commita com aprovação explícita. Use quando ele pedir para commitar. Pedir commit não é pedir
  push.
---

# Commit

## Convenção
- Inglês no assunto e no corpo. Formato `<type>(<scope>): <assunto no imperativo>`; sem escopo quando a mudança pega o repo todo.
- Tipos: `feat`, `fix`, `refactor`, `docs`, `test`, `build`, `chore`, `ci`, `style`, `perf`. Use o tipo que a mudança é de fato, não `feat` para tudo: o release-please gera versão e changelog a partir dele.
- Escopos: o nome da pasta de topo (`front`, `api`, `workers`, `common`, `infra`, `specs`, `docs`, `design`) ou `agents` para `AGENTS.md` e `.agents/`.
- Issue do Linear: o Linear só liga um commit à issue se houver uma palavra mágica antes do id; o id sozinho não liga. Na última linha do corpo, antes da coautoria, escreva `Refs RUM-12` num commit intermediário (liga sem mudar o status) ou `Fixes RUM-12` no commit que conclui a issue (a move para Done quando chega na `main`). A descrição do PR leva `Fixes RUM-12` também, porque o merge é squash. Sem issue, sem linha; nunca invente um id.
- Título do PR: também em Conventional Commits (`feat(front): ...`). No squash ele vira o commit da `main`, e é dele que o release-please tira a versão e o changelog; o check `pr-title` reprova título fora do padrão. `feat` sobe o minor, `fix` o patch, `!` ou `BREAKING CHANGE:` o major; `docs`, `ci`, `chore`, `test` e `build` não geram versão.
- Termine a mensagem com a linha de coautoria do agente, quando o cliente pedir uma.

## Passos
1. Veja `git status --porcelain --untracked-files=all` e `git diff --stat`.
2. Separe por responsabilidade: refatoração preparatória antes da funcionalidade; dependências e build como `build`; docs que só descrevem a mudança vão junto dela, docs sem relação vão num `docs` à parte. Ordene para cada commit compilar sozinho.
3. Mostre a lista de commits proposta (tipo, escopo, assunto) e **cada comando `git commit`**, e espere o "pode". Uma aprovação vale para os commits mostrados, nada além.
4. Adicione por caminho explícito (`git add <arquivos>`), nunca `git add -A` com arquivos sem relação na árvore. Antes, confira que nada sensível entrou (`.env`, `*.tfvars`, estado ou plano do Terraform, chaves): o repo é público.
5. Rode as verificações da skill [gate](../gate/SKILL.md) do que mudou quando houver código.
6. O corpo explica o **porquê** (problema, decisão, consequência para quem revisa), não repete o diff.

## Regras
- Nunca `--no-verify` nem desligar hooks. Hook falhou: corrija a causa e faça um commit novo (não `--amend` de um commit que não existiu).
- Arquivo com mudanças de dois commits: salve a árvore inteira numa pasta temporária fora do repo antes de separar e confira no fim que nada se perdeu.
- Push é outra ação, com outra aprovação.

## Relatório (pt-BR)
`git log --oneline` dos commits novos, uma linha sobre cada um, verificações feitas, o que ficou sem commit e por quê, e a confirmação de que nada foi enviado ao GitHub.
