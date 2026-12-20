# 0006. Parameter Store para configuração e segredos

- **Status:** Aceito
- **Data:** 2026-12-09

## Contexto
O Rumo tem configuração e segredos (chave da Gemini API, token do bot do Telegram, credenciais do Neon e do Kafka). O repositório é público, então nada disso pode estar no código. O Secrets Manager cobra por segredo por mês; o Parameter Store (parâmetros padrão, `SecureString`) não.

## Decisão
**Parameter Store por padrão** para configuração e segredos. **Secrets Manager só quando um serviço exige** (a senha do Kafka no gatilho do Lambda) ou quando for preciso rotação automática.

## Consequências
- Custo de segredos em torno de US$ 0,40/mês (o segredo do Kafka).
- Os Lambdas leem os parâmetros na inicialização; com SnapStart, um segredo lido antes do snapshot fica no snapshot, o que precisa ser considerado ao rotacionar.
- Nenhum segredo em código, arquivo versionado, variável de ambiente em texto no Terraform, log ou issue.
