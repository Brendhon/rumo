# 0004. Acesso por convite

- **Status:** Aceito
- **Data:** 2026-12-09

## Contexto
O Rumo é multiusuário desde o início, mas cada usuário gasta IA (avaliação e embeddings), que é paga. Cadastro aberto deixaria o custo sem teto e atrairia abuso. Recrutadores precisam ver o produto funcionando sem criar conta.

## Decisão
Cadastro **só para convidados**: login pelo Cognito com Google, e o gatilho **Pre sign-up** recusa quem não tem convite. Cada usuário tem cota. Uma **conta de demonstração somente leitura**, com dados de exemplo, mostra o produto a recrutadores.

## Consequências
- O gasto com IA fica limitado pelo número de convites e pela cota por usuário.
- Os gatilhos do Cognito têm prazo fixo de 5 segundos e, sem resposta, o login falha. Por isso o Pre sign-up é **Java puro e enxuto** (sem Spring, só consulta a tabela de convites) e usa SnapStart.
- É preciso manter uma tabela de convites e um jeito de emitir convites.
- Login nunca por SMS (custo e fraude).
