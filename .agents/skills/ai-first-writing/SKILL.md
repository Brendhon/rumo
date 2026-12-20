---
name: ai-first-writing
description: >-
  O que pode e o que não pode entrar nos documentos de instrução do Rumo (AGENTS.md, SKILL.md,
  READMEs, comentários de código), escritos para o agente que faz a próxima tarefa. Use ao criar
  ou reescrever qualquer um deles, ao criar uma skill nova ou quando pedirem para documentar ou
  limpar instruções. Não vale para specs nem ADRs, que registram decisões datadas.
---

# Escrita para agentes

Cada linha de uma instrução é lida pelo agente em toda tarefa daquela área e precisa ser mantida por toda tarefa que a mude. Uma linha só fica se passar nos dois testes:
1. **O agente da próxima tarefa usa:** diz onde algo está, o que não pode quebrar ou por que a mudança óbvia está errada.
2. **Sobrevive à próxima tarefa sem mudar:** descreve uma regra, não o estado atual.

Falhou em um dos dois: apague, não melhore.

## Nunca escrever
| O quê | Por quê | Onde fica |
|---|---|---|
| Estado e histórico: "por enquanto", "já entregue", "próximo passo", datas, "antes era" | fica velho na próxima tarefa | git log, corpo do commit, issue do Linear |
| Versões de ferramentas fora do arquivo que as configura | descola do `pom.xml` / `package.json` | o arquivo de configuração |
| Contagens que mudam ("são 4 workers") | mentem quando algo muda | uma frase sem número, ou o limite como regra |
| Listas de arquivos que um `ls`/glob acha | quebram a cada renome | o ponto de entrada e o padrão de nome |
| Meta-texto ("este arquivo resume...", "leia com atenção") | gasta tokens à toa | nada |
| Conteúdo de outra skill ou de um ADR copiado | diverge sem aviso | um link para o dono |
| Caminhos absolutos da máquina | quebram ao mover e expõem a máquina num repo público | caminho relativo à raiz do repo |
| Comentário de código que narra o código | repete o diff | nada |

## Sempre manter
O **porquê** que não aparece no código, em uma a três linhas: a armadilha, a ordem obrigatória, a alternativa óbvia que está errada. Exemplo: "Pre sign-up em Java puro, sem Spring: o Cognito dá 5 segundos e o login falha se passar".

Na dúvida entre porquê e história, **mantenha e sinalize**.

## Um fato, um arquivo
Regra global → `AGENTS.md`; fluxo de uma tarefa → `SKILL.md` da skill; detalhe longo → `references/` da skill; decisão de arquitetura → `docs/adr/`; como rodar → `README.md` da pasta. Quando algo muda de direção, reescreva a seção em vez de acrescentar um adendo.

## Formato e idioma
- `AGENTS.md`: curto, só roteia e lista regras globais.
- `SKILL.md`: frontmatter com `name` e uma `description` que diga **quando** usar; depois passos e regras.
- `AGENTS.md`, skills, specs e ADRs em pt-BR; `README.md` das pastas, código e comentários em inglês; `README.md` da raiz bilíngue, inglês primeiro.

## Ao terminar
Liste as frases apagadas que continham *porque / para que / senão / nunca / não*, com `arquivo:linha`, para ele decidir se algo merece ir para o corpo do commit.
