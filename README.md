# IDEIA

**Toda mudança começa com uma ideia.**

IDEIA é um mural digital público e colaborativo para publicar, descobrir e discutir ideias. O projeto será desenvolvido como monorepo, começando pelo backend.

## Stack aprovada para o backend

- Node.js e TypeScript
- NestJS 11
- MongoDB com Mongoose
- Zod para validação
- OpenAPI/Swagger
- Jest
- npm Workspaces

A integração de Zod com Swagger utiliza `nestjs-zod`, compatível com NestJS 11. Os schemas compartilhados com o frontend serão avaliados quando essa aplicação for desenvolvida.

## Estrutura atual

- `apps/api`: dependências do backend
- `packages/shared`: workspace reservado para contratos compartilhados quando houver necessidade real

O frontend não está sendo desenvolvido nesta etapa.
