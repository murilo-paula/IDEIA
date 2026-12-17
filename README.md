# IDEIA

**Toda mudança começa com uma ideia.**

IDEIA é um mural digital público e colaborativo para publicar, descobrir e discutir ideias. O projeto é um monorepo e será desenvolvido primeiro pelo backend.

## Stack aprovada para o backend

- Node.js e TypeScript
- NestJS 11
- MongoDB com Mongoose
- Zod para validação (`nestjs-zod`)
- OpenAPI/Swagger
- Jest
- npm Workspaces

Os schemas compartilhados com o frontend serão avaliados quando essa aplicação for desenvolvida. O workspace `packages/shared` não deve receber abstrações sem uma necessidade real.

## Estrutura

- `apps/api`: API NestJS
- `packages/shared`: workspace reservado para contratos compartilhados
- `docs/architecture/decisions`: decisões de arquitetura aprovadas

O frontend não está sendo implementado nesta etapa.

## Endpoints implementados

- `POST /ideas`: publica uma ideia.
- `GET /ideas/:id`: consulta uma ideia pelo ID.
- `GET /ideas`: lista ideias mais recentes primeiro e aceita `tag`, `limit` e `offset`. O limite padrão é 20 e o máximo é 50.

## Configuração local

1. Instale as dependências na raiz:

   ```bash
   npm install
   ```

2. Copie `.env.example` para `.env` na raiz do monorepo.
3. Inicie o MongoDB local:

   ```bash
   docker compose up -d mongodb
   ```

4. Inicie a API em modo de desenvolvimento:

   ```bash
   npm run start:api
   ```

5. A documentação Swagger ficará disponível em `http://localhost:3000/api/docs`.

## Comandos úteis

- `npm run build:api`: compila a API.
- `npm run test:api`: executa os testes da API.

O valor de `MODERATOR_TOKEN` em `.env.example` é apenas um placeholder; substitua-o por um segredo aleatório antes de utilizar operações de moderação.
