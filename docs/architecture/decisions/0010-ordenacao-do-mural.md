# ADR 0010: Ordenação selecionável do mural

- **Status:** Aceita; complementa a ADR 0008
- **Data:** 2026-12-16

## Contexto

A experiência visual será um mural de ideias em post-its, com carregamento contínuo conforme a pessoa rola a página. O mural também terá um controle para alternar a ordem cronológica.

## Decisão

- Manter o carregamento por páginas (`limit`/`offset`), em vez de baixar todas as ideias de uma vez.
- Manter `newest` como ordenação padrão.
- Permitir `sort=newest` e `sort=oldest` na API, para o frontend alternar entre as ideias mais novas primeiro e as mais antigas primeiro.
- Preservar paginação por deslocamento para o MVP; os limites definidos na ADR 0008 continuam válidos.

## Alternativas consideradas

- Buscar todas as ideias em uma única resposta.
- Paginação por cursor, mais estável quando novos registros chegam durante a navegação, mas com maior complexidade.

## Justificativa

Carregar páginas conserva a experiência de rolagem contínua sem enviar todo o mural de uma vez. A opção de ordenação atende ao controle solicitado para o frontend e mantém um valor padrão compatível com a implementação atual.

## Consequências

- A API retorna uma página por requisição; o frontend solicita a próxima ao se aproximar do fim do mural.
- A paginação por offset pode deslocar itens quando novas ideias são inseridas. A limitação foi aceita para o MVP e pode ser revista se causar duplicações ou lacunas perceptíveis.
