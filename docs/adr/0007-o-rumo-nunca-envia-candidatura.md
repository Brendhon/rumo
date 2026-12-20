# 0007. O Rumo nunca envia candidatura

- **Status:** Aceito
- **Data:** 2026-12-09

## Contexto
Seria tecnicamente possível preencher e enviar candidaturas automaticamente. Mas, sem ninguém conferindo, o Rumo enviaria material em nome de outras pessoas; os sites de vagas proíbem automação e bloqueiam contas; e um navegador headless no Lambda é caro e frágil.

## Decisão
**O Rumo nunca envia candidatura** nem preenche formulário de vaga. Ele prepara o material (nota, lacunas, motivo, currículo sob medida) e entrega o link direto da vaga; o usuário decide, envia e marca no tracker. Também nunca raspa o LinkedIn: só fontes com API ou feed público.

## Consequências
- O usuário continua dono de cada candidatura enviada em seu nome.
- Sem risco de banir contas dos usuários nem de violar termos dos sites.
- Sem navegador headless na infraestrutura.
- O tracker depende de o usuário marcar o andamento à mão.
