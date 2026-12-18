# Prompt para Claude: desenho estruturado do MongoDB no IDEIA

Cole o conteúdo abaixo no Claude, preferencialmente com acesso ao repositório `IDEIA`. Se o Claude não tiver acesso ao código, o contexto incluído é suficiente para gerar o desenho.

```text
Você é um arquiteto de software. Analise o projeto IDEIA e produza um documento
em português do Brasil com um desenho estruturado de como o MongoDB é usado na API.
Não altere arquivos do repositório; apenas gere o documento.

Use Mermaid para os diagramas. Toda afirmação deve vir do código ou do contexto abaixo.
Se algo não puder ser confirmado, escreva "não confirmado no código" em vez de inventar.

Estrutura obrigatória da resposta:

1. # Visão geral do uso do MongoDB
   - Um parágrafo curto explicando o papel do MongoDB, do Mongoose e do replica set local.

2. ## Diagrama de entidades e coleções
   - Um bloco Mermaid `erDiagram` com:
     - banco lógico `ideia`;
     - coleções `ideas`, `comments` e `likes`;
     - campos e tipos de cada coleção;
     - chaves `_id`;
     - índices:
       - `comments`: `{ ideaId: 1, createdAt: 1, _id: 1 }`;
       - `likes`: `{ ideaId: 1, visitorId: 1 }`, único;
     - relacionamentos lógicos por `ObjectId`, sem `populate`.
   - Deixe explícito que `likesCount` NÃO é armazenado em `ideas`; ele é derivado da coleção `likes`.

3. ## Infraestrutura e conexão
   - Um bloco Mermaid `flowchart` mostrando:
     - navegador em `localhost:5173`;
     - Vite com proxy `/ideas` para `localhost:3000`;
     - API NestJS com `@nestjs/mongoose`;
     - MongoDB 8.0 em `127.0.0.1:27017`, database `ideia`, replica set `rs0`;
     - volume Docker `ideia-mongodb-data`;
     - variáveis `.env` relevantes: `MONGODB_URI`, `LIKE_COOKIE_SECRET`, `MODERATOR_TOKEN`, `WEB_ORIGIN`.

4. ## Fluxos de escrita e leitura
   - Um bloco Mermaid `sequenceDiagram` cobrindo:
     - `POST /ideas`: validação Zod -> `ideas.insert` -> resposta com `likesCount: 0`;
     - `GET /ideas`: `ideas.find` paginado/ordenado + `ideas.countDocuments` + `likes.aggregate` por página;
     - `POST /ideas/:ideaId/comments`: checar ideia -> `comments.insert`;
     - `POST /ideas/:ideaId/likes`: cookie assinado `ideia_visitor_id` -> `likes.insert` ou catch de duplicidade -> `likes.countDocuments`;
     - `DELETE /ideas/:ideaId/likes`: `likes.deleteOne` -> `likes.countDocuments`;
     - `DELETE /ideas/:id`: token de moderador -> transação com `comments.deleteMany`, `likes.deleteMany`, `ideas.deleteOne`.

5. ## Matriz endpoint x operação MongoDB
   - Tabela Markdown com colunas: endpoint, finalidade, coleções afetadas, operações Mongoose/MongoDB, observações.
   - Inclua limites de rate limit quando existirem no código.

6. ## Decisões de modelagem e consequências
   - Explique por que comentários e curtidas ficam em coleções separadas.
   - Explique por que a contagem de curtidas é derivada.
   - Explique por que o replica set `rs0` é necessário.
   - Explique a idempotência de curtir/descurtir e o papel do índice único.
   - Explique que cookies são assinados, mas não criptografados, e não provam identidade real da pessoa.

7. ## Pontos de atenção para evolução
   - Aponte, sem propor mudanças obrigatórias:
     - filtro por tag usa regex e não há índice explícito em `tags`;
     - ordenação de ideias usa `createdAt` e `_id`, mas não há índice composto explícito para essa lista;
     - rate limit em memória não serve para múltiplas instâncias;
     - produção pode exigir configuração explícita de `autoIndex`, domínio/Secure do cookie e storage compartilhado.

8. ## Referências de arquivo
   - Liste os arquivos usados como fonte, no mínimo:
     - `apps/api/src/app.module.ts`;
     - `apps/api/src/config/env.schema.ts`;
     - `apps/api/src/ideas/idea.schema.ts`;
     - `apps/api/src/comments/comment.schema.ts`;
     - `apps/api/src/likes/like.schema.ts`;
     - `apps/api/src/ideas/ideas.service.ts`;
     - `apps/api/src/comments/comments.service.ts`;
     - `apps/api/src/likes/likes.service.ts`;
     - `apps/api/src/moderation/moderation.service.ts`;
     - `apps/api/src/likes/likes.controller.ts`;
     - `docker-compose.yml`;
     - `.env.example`.

Contexto confirmado do projeto IDEIA:

- Banco lógico usado pela API: `ideia`.
- MongoDB roda em Docker com comando `mongod --replSet rs0 --bind_ip_all`, porta local `127.0.0.1:27017`, imagem `mongo:8.0`, volume `ideia-mongodb-data`.
- O healthcheck do Docker inicializa/verifica o replica set `rs0`.
- `MONGODB_URI` no `.env.example`: `mongodb://127.0.0.1:27017/ideia?replicaSet=rs0`.
- `AppModule` configura `ConfigModule` global, valida env com Zod e registra `MongooseModule.forRootAsync`.
- Os módulos registram modelos com `MongooseModule.forFeature`.

Coleção `ideas`:
- `_id`: ObjectId;
- `title`: string obrigatório, trim, máximo 120;
- `description`: string obrigatório, trim, máximo 3000;
- `author`: string obrigatório, trim, máximo 80;
- `tags`: array de strings, padrão `[]`;
- `createdAt` e `updatedAt`: datas geradas por `timestamps: true`;
- `versionKey: false`;
- não armazena `likesCount`.

Coleção `comments`:
- `_id`: ObjectId;
- `ideaId`: ObjectId com `ref: "Idea"`, obrigatório;
- `author`: string obrigatório, trim, máximo 80;
- `content`: string obrigatório, trim, máximo 1000;
- `createdAt`: data; `updatedAt` não é gerado;
- `versionKey: false`;
- índice `{ ideaId: 1, createdAt: 1, _id: 1 }`.

Coleção `likes`:
- `_id`: ObjectId;
- `ideaId`: ObjectId com `ref: "Idea"`, obrigatório;
- `visitorId`: string, UUID v4 do cookie assinado `ideia_visitor_id`, máximo 36;
- `createdAt`: data; `updatedAt` não é gerado;
- `versionKey: false`;
- índice único `{ ideaId: 1, visitorId: 1 }`.

Comportamento confirmado:
- `GET /ideas` filtra por tag com regex ancorada case-insensitive, ordena por `createdAt` e `_id`, pagina com `skip`/`limit`, conta com `countDocuments` e buscou contagens de likes da página com `aggregate([$match, $group, $sum])`.
- `GET /ideas/:id` usa `findById` e `likes.countDocuments`.
- `POST /ideas` usa `ideaModel.create` e retorna `likesCount: 0`.
- Comentários são criados após verificar que a ideia existe; listagem é oldest-first com paginação.
- Curtir usa cookie assinado por `cookie-parser` com `LIKE_COOKIE_SECRET`; se inválido/ausente, gera `randomUUID()` e escreve cookie `HttpOnly`, `SameSite=Lax`, `Secure` em produção, validade de 1 ano.
- Curtir é idempotente: duplicidade do índice único (código 11000) é tratada como sucesso sem alteração.
- Descurtir usa `deleteOne({ ideaId, visitorId })` quando há cookie válido; também é idempotente.
- `likesCount` é sempre calculado a partir da coleção `likes`.
- Exclusão moderada usa `Authorization: Bearer <MODERATOR_TOKEN>` e uma transação MongoDB para remover comentários, curtidas e a ideia.
- Rate limits confirmados: global 120/min; criar ideia 5/10 min; comentar 10/10 min; curtir/descurtir 60/min; excluir como moderador 10/min.

Formato final: Markdown limpo, sem prefácio fora da estrutura, sem código de aplicação e sem sugestões não solicitadas além da seção "Pontos de atenção para evolução".
```
