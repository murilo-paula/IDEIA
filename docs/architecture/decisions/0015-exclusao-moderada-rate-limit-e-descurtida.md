# ADR 0015: Exclusão moderada, rate limit e remoção de curtida

- **Status:** Aceita
- **Data:** 2026-12-17
- **Complementa:** ADR 0007, ADR 0014

## Contexto

O MVP precisa permitir moderação básica de conteúdo público, reduzir abuso por volume de requisições e suportar a remoção da curtida pelo mesmo navegador (extensão aprovada do briefing).

## Decisão

- `DELETE /ideas/:id` é restrito à moderação por `Authorization: Bearer <MODERATOR_TOKEN>`.
- A exclusão de uma ideia remove em cascata seus comentários e curtidas.
- A remoção em cascata é executada em transação MongoDB; o ambiente local usa replica set de um nó (`rs0`) no Docker Compose para suportar transações.
- Limites por IP no MVP: criação de ideias `5/10 min`, comentários `10/10 min`, curtidas/descurtidas `60/min`, exclusão moderada `10/min`.
- `DELETE /ideas/:ideaId/likes` remove a curtida do navegador identificado pelo cookie assinado; a operação é idempotente.

## Consequências

- `MODERATOR_TOKEN` passa a ser obrigatório na configuração.
- Sem replica set, a exclusão transacional não funciona; o `docker-compose.yml` inclui inicialização/healthcheck do `rs0`.
- Limites por IP são proteção básica e podem afetar redes compartilhadas; múltiplas instâncias exigiriam armazenamento compartilhado de rate limit.
- Não há exclusão individual de comentário no MVP; comentários só são removidos pela exclusão moderada da ideia.
