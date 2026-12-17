# ADR 0011: Ordem e paginação de comentários

- **Status:** Aceita; complementa a ADR 0009
- **Data:** 2026-12-16

## Contexto

Comentários são documentos independentes associados a uma ideia. A tela de detalhes precisa mostrá-los em sequência de conversa, sem carregar uma quantidade ilimitada de documentos em uma única resposta.

## Decisão

- Listar comentários do mais antigo para o mais novo, ordenando por `createdAt` crescente e `_id` crescente para desempate.
- Usar `limit`/`offset` com os mesmos limites da listagem de ideias: padrão 20, máximo 50 e offset padrão 0.
- Retornar `items`, `total`, `limit` e `offset`.

## Justificativa

A ordem cronológica preserva a sequência da conversa. Reutilizar o contrato de paginação da API torna o consumo consistente e limita o tamanho das respostas.

## Consequências

- A consulta de comentários deve filtrar por `ideaId` e usar o índice composto da coleção.
- A política de remoção de comentários quando uma ideia é excluída continua pendente.
