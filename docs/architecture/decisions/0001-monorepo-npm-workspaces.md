# ADR 0001: Monorepo com npm Workspaces

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

O IDEIA terá uma API e um frontend mantidos no mesmo repositório. O desenvolvimento começa pelo backend; o frontend será desenvolvido depois. Tipos ou contratos só devem ser compartilhados quando houver necessidade concreta.

## Decisão

Usar um monorepo com npm Workspaces. A raiz declara `apps/*` e `packages/*`; a API fica em `apps/api`. `packages/shared` existe como workspace reservado, mas não receberá abstrações ou contratos até que o compartilhamento seja necessário.

## Alternativas consideradas

- Repositórios separados para API e frontend.
- Monorepo sem Workspaces, com instalação independente em cada aplicação.
- Criar contratos compartilhados desde o início.

## Justificativa

A organização mantém frontend e backend separados no mesmo repositório, com uma instalação e um lockfile coordenados. Workspaces atendem à estrutura desejada sem exigir uma ferramenta adicional de monorepo.

## Consequências

- A API será desenvolvida e validada antes do frontend.
- O frontend poderá ser adicionado como workspace quando começar sua implementação.
- `packages/shared` não será usado apenas para preencher a estrutura; seu conteúdo será decidido na fase de integração.
- Dependências específicas ficam nos workspaces que as utilizam.
