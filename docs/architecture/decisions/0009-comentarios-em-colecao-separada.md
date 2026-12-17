# ADR 0009: Comentários em coleção separada

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

Uma ideia pode receber vários comentários ao longo do tempo. Embutir uma lista crescente de comentários no documento da ideia aumenta continuamente esse documento e acopla a gravação de comentários à gravação da ideia.

## Decisão

Armazenar cada comentário como um documento independente em uma coleção `comments`, referenciando a ideia por `ideaId` (ObjectId). O comentário conterá o autor informado, o texto e a data gerada pela API.

## Alternativas consideradas

- Embutir comentários como subdocumentos no documento da ideia.

## Justificativa

A coleção separada permite consultar e persistir comentários sem aumentar o documento da ideia indefinidamente e deixa aberta a possibilidade de paginar comentários se o volume justificar.

## Consequências

- Consultar detalhes com comentários exige buscar a ideia e seus comentários separadamente.
- A coleção deverá ter índice por `ideaId`; ordenação e paginação de comentários serão decididas antes de implementar esses endpoints.
- A regra de negócio para remover comentários quando a ideia for excluída ainda precisa ser definida antes do endpoint de exclusão.
- Comentários não serão embutidos no documento de ideia.
