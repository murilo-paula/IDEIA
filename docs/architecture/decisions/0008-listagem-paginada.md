# ADR 0008: Ordenação e paginação da listagem de ideias

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

O mural precisa listar ideias e permitir filtros por tag. O frontend precisará consumir páginas controladas e receber o total de resultados. A estratégia deve ser simples para o MVP e evitar consultas sem limite.

## Decisão

- Ordenar por `createdAt` decrescente e usar `_id` decrescente como critério secundário para desempate.
- Usar paginação por `limit` e `offset`.
- Usar `limit=20` por padrão, com máximo de 50; `offset=0` por padrão.
- Retornar `items`, `total`, `limit` e `offset`.
- Filtrar por uma tag exata, sem diferenciar maiúsculas de minúsculas.

## Alternativas consideradas

- Paginação por cursor, mais estável quando novos registros chegam durante a navegação, mas com contrato e implementação mais complexos.
- Retornar uma lista sem metadados de paginação.

## Justificativa

A paginação por deslocamento é direta para o MVP e simples de consumir no frontend. O limite máximo evita respostas sem controle. A ordenação secundária por `_id` torna a ordem determinística quando várias ideias têm o mesmo timestamp.

## Consequências

- Novas ideias podem deslocar itens entre páginas baseadas em offset; essa limitação é aceitável para a primeira versão.
- Se o volume ou a frequência de novas ideias tornar esse comportamento problemático, a API poderá migrar para cursores.
- O total é calculado para o filtro aplicado e pode exigir uma consulta adicional ao MongoDB.
