# 0008. Internacionalização no idioma do usuário

- **Status:** Aceito
- **Data:** 2026-12-20

## Contexto
O Rumo é portfólio público, lido também por recrutadores de fora do Brasil, e o produto atende quem procura vaga no Brasil e no exterior. Idioma não é só a interface: a nota, o motivo e as lacunas que a Ariadne escreve, as mensagens do Telegram e o currículo sob medida também são texto para o usuário. Tirar texto fixo de telas prontas custa mais a cada tela nova.

## Decisão
- **Interface em pt-BR (idioma de origem) e inglês**, com o **i18n nativo do Angular** (`@angular/localize`): todo texto visível é marcado com um ID fixo (`i18n="@@..."` no template, `` $localize`:@@...:` `` no TypeScript) e o build gera um site por idioma (`/pt-BR/`, `/en/`).
- O build falha se faltar tradução de alguma mensagem (`i18nMissingTranslation: error`).
- **O idioma escolhido pelo usuário governa tudo o que o Rumo produz para ele:** interface, Ariadne (nota, motivo, lacunas, sugestões de currículo), Telegram e qualquer outro texto gerado.

## Consequências
- Sem custo em tempo de execução: cada idioma já vem compilado. Trocar de idioma recarrega a página na pasta do outro idioma.
- Toda tela nova nasce com os textos marcados e traduzidos nos dois idiomas; esquecer a tradução quebra o build, não o site.
- A hospedagem precisa servir uma pasta por idioma e escolher a inicial (Fase F do marco 0).
- O perfil do usuário ganha a preferência de idioma, e os prompts da Ariadne e as mensagens do notificador recebem esse idioma (detalhado nos marcos 4 e 5).
- Alternativa descartada: tradução em tempo de execução (Transloco, ngx-translate), que troca de idioma sem recarregar mas acrescenta uma biblioteca de terceiros e o download das traduções; trocar de idioma é raro num painel pessoal.
