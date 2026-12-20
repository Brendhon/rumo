---
name: gate
description: >-
  Roda a validação de cada módulo do Rumo tocado por uma mudança (Java, front, infra, design) e
  mostra a saída real e o número de testes antes de dizer que terminou. Use ao terminar qualquer
  mudança de código, configuração ou infra, ou quando ele pedir para validar o repo.
---

# Gate

Rode **antes** de dizer que uma tarefa terminou, em **todo** módulo tocado, não só no principal: execuções focadas enquanto itera, completas antes de entregar.

## Regras
- Cole a saída real do comando (o final basta). Nunca resuma saída que não viu.
- Informe o número literal de testes e se passou ou falhou. Zero testes é "0 testes", nunca "testes passaram".
- Algum passo falhou: corrija e rode de novo. Nunca declare sucesso com gate parcial; diga o que rodou, o que falhou e o que ficou de fora.
- Módulo ainda sem build (sem `pom.xml`, sem `package.json`): diga que não há o que rodar, em vez de dizer que passou.
- Não rode um navegador automatizado ao mesmo tempo que um gate pesado: o build trava a máquina e a página local. Faça a [checagem no navegador](../browser-check/SKILL.md) antes ou depois.
- Mudança só de texto (Markdown, comentários): gate leve, só do que foi tocado; diga que foi o leve e por quê.

## Comandos por módulo

### Java (`common/`, `api/`, `workers/`), da raiz do repo
```bash
./mvnw -B -ntp verify                  # tudo
./mvnw -B -ntp -pl common -am verify   # só um módulo e o que ele depende
```
Use o `./mvnw`, não um `mvn` instalado: ele baixa a versão do Maven fixada em `.mvn/wrapper/` e confere o checksum. Ele baixa o `.zip` quando há `unzip` e o `.tar.gz` quando não há, e o checksum é do `.zip`: sem `unzip` na máquina, o wrapper recusa rodar.
Use `./mvnw clean verify` depois de renomear ou apagar classes ou recursos: o `verify` reaproveita `target/` e pode passar com arquivo que não existe mais.

### `front/`, de dentro de `front/`
Os scripts do `package.json` são a fonte: rode os de teste (sem modo observação: `npm test -- --watch=false`, senão o Vitest fica esperando mudanças), lint (se existir) e build. O build de produção precisa passar, porque é ele que vai para o S3.
Mudou texto de interface: rode `npm run extract-i18n` e `npm run build:all`, que falha se faltar tradução em algum idioma.
Mudou `front/src/styles/tokens.css`: rode também as verificações da skill [design-system](../design-system/SKILL.md).

### `infra/`, de dentro da pasta do Terraform tocada
```bash
terraform fmt -check -recursive
terraform validate
```
**Nunca cole a saída de `terraform plan`** no chat, em log público, issue ou PR: o repo é público e o plano expõe IDs e valores da conta. Se o plano for preciso, mostre só a contagem e a lista de recursos (endereços) afetados.

### `design/`
Sem build. Abra os protótipos tocados com a skill [browser-check](../browser-check/SKILL.md).

## Relatório
Uma tabela por módulo (compilação, lint, testes com número, build) com ✅, ❌ ou "não se aplica"; a saída crua de cada falha; a lista de arquivos novos não versionados.

## Nunca
- Declarar pronto com passo obrigatório falhando ou sem rodar.
- Commitar, criar branch ou dar push como parte do gate.
- Reformatar arquivos sem relação para fazer o lint passar.
