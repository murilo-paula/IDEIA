# IDEIA

**Toda mudança começa com uma ideia.**

IDEIA é um mural digital público e colaborativo para publicar, descobrir e discutir ideias. O projeto é um monorepo e está sendo desenvolvido primeiro pelo backend. O frontend será feito em uma etapa posterior.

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

## Endpoints implementados

- `POST /ideas`: publica uma ideia.
- `GET /ideas/:id`: consulta uma ideia pelo ID.
- `GET /ideas`: lista ideias em páginas e aceita `tag`, `sort`, `limit` e `offset`. `sort` aceita `newest` (padrão) ou `oldest`; `limit` é 20 por padrão e aceita até 50 itens.
- `DELETE /ideas/:id`: exclui uma ideia e remove em cascata seus comentários e curtidas (moderação). Requer `Authorization: Bearer <MODERATOR_TOKEN>`.
- `POST /ideas/:ideaId/likes`: registra uma curtida por navegador; requisições repetidas são idempotentes.
- `DELETE /ideas/:ideaId/likes`: remove a curtida do navegador atual; requisições repetidas são idempotentes.
- `POST /ideas/:ideaId/comments`: adiciona um comentário a uma ideia existente.
- `GET /ideas/:ideaId/comments`: lista comentários do mais antigo para o mais novo, com `limit` e `offset`.

O mural deve carregar as ideias por páginas conforme a pessoa rola a tela; não é necessário baixar todas de uma vez.

Limites por IP (MVP): criação de ideias `5/10 min`, comentários `10/10 min`, curtidas/descurtidas `60/min`, exclusão moderada `10/min`.

## Requisitos para desenvolvimento local

- Git
- Node.js 24 LTS (npm incluído)
- Docker com Docker Compose: Docker Engine no Ubuntu ou Docker Desktop no Windows

A configuração do projeto está em uma branch de desenvolvimento. Os comandos abaixo usam `feature/api-bootstrap`; depois que ela for integrada à `main`, basta clonar a branch padrão.

## Baixar e executar no Ubuntu

1. Instale o Git, Node.js 24 LTS e Docker Engine com o plugin Docker Compose. Para Node.js, você pode usar `nvm` e seguir as instruções oficiais:
   - [nvm para Linux](https://github.com/nvm-sh/nvm#installing-and-updating)
   - [Docker Engine no Ubuntu](https://docs.docker.com/engine/install/ubuntu/)

   Depois de instalar o `nvm`, instale o Node.js 24:

   ```bash
   nvm install 24
   nvm use 24
   ```

2. Clone a branch de desenvolvimento e entre na pasta do projeto:

   ```bash
   git clone --branch feature/api-bootstrap https://github.com/murilo-paula/IDEIA.git
   cd IDEIA
   ```

3. Instale as dependências e crie sua configuração local:

   ```bash
   npm install
   cp .env.example .env
   ```

   O `.env` fica na raiz do monorepo e não deve ser enviado ao Git. Substitua `LIKE_COOKIE_SECRET` por um segredo aleatório (no Ubuntu, gere um com `openssl rand -hex 32`). O `MODERATOR_TOKEN` também é apenas um placeholder; troque-o antes de usar operações de moderação.

4. Inicie o MongoDB e, em outro terminal, a API:

   ```bash
   docker compose up -d mongodb
   npm run start:api
   ```

5. Acesse a documentação Swagger em <http://localhost:3000/docs>.

## Baixar e executar no Windows

1. Instale o [Git for Windows](https://git-scm.com/download/win), o [Node.js 24 LTS](https://nodejs.org/en/download) e o [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) com WSL 2 habilitado.

2. Abra o PowerShell, clone a branch de desenvolvimento e entre na pasta:

   ```powershell
   git clone --branch feature/api-bootstrap https://github.com/murilo-paula/IDEIA.git
   Set-Location IDEIA
   ```

3. Instale as dependências e crie sua configuração local:

   ```powershell
   npm install
   Copy-Item .env.example .env
   ```

   Gere um segredo para `LIKE_COOKIE_SECRET` com `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` e coloque o resultado em `.env`. Não compartilhe nem envie esse arquivo ao Git.

4. Com o Docker Desktop iniciado, suba o MongoDB e inicie a API:

   ```powershell
   docker compose up -d mongodb
   npm run start:api
   ```

5. A documentação Swagger ficará em <http://localhost:3000/docs>.

## Testes, build e encerramento

Execute a partir da raiz do monorepo:

```bash
npm run test:api
npm run build:api
```

Para encerrar a API, pressione `Ctrl+C` no terminal em que ela está rodando. Para parar o MongoDB sem apagar os dados persistidos no volume:

```bash
docker compose down
```

A exclusão moderada exige `Authorization: Bearer <MODERATOR_TOKEN>` no endpoint `DELETE /ideas/:id`.
