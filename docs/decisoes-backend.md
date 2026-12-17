# Decisões do Backend (MVP) — IDEIA

Resumo das decisões mais importantes tomadas na construção do backend, ordenadas por prioridade (da mais importante para a menos importante).

## 1. Backend-first em monorepo com stack base aprovada
- **Decisão:** construir primeiro o backend (frontend depois) em monorepo com npm workspaces (`apps/api`, `packages/shared` reservado, `docs/architecture/decisions`).
- **Stack:** Node.js + TypeScript + NestJS 11, com Jest para testes durante o desenvolvimento.
- **Por quê:** estabelece uma base única e consistente para evolução do MVP, com validação incremental antes da interface.
- **Refs:** ADR 0001, ADR 0002, ADR 0006.

## 2. Persistência em MongoDB/Mongoose com replica set local para transações
- **Decisão:** usar MongoDB com Mongoose; em desenvolvimento/local usar instância única com replica set `rs0` (Docker Compose com healthcheck/init).
- **Por quê:** suporta operações transacionais necessárias para exclusão moderada em cascata (ideia + comentários + curtidas) com integridade.
- **Refs:** ADR 0003, ADR 0015, `docker-compose.yml`, `.env.example`.

## 3. Contrato de API validado com Zod e documentado com OpenAPI/Swagger
- **Decisão:** validar entrada/configuração com Zod (incluindo variáveis de ambiente) e expor documentação OpenAPI/Swagger (`/docs`).
- **Por quê:** reduz erros de payload/configuração, mantém contrato explícito e facilita testes/integração do frontend futuro.
- **Refs:** ADR 0004, ADR 0005.

## 4. Interações anônimas com identidade de navegador por cookie assinado (sem CAPTCHA no MVP)
- **Decisão:** identificar curtidas por cookie assinado (`ideia_visitor_id`, UUID, HttpOnly, SameSite=Lax, Secure em produção, validade de 1 ano), com segredo `LIKE_COOKIE_SECRET`; sem CAPTCHA no MVP.
- **Por quê:** atende ao requisito de limitar curtidas por navegador sem autenticação de usuário, com abordagem simples para o MVP.
- **Refs:** ADR 0007, ADR 0014.

## 5. Moderação com token de ambiente e exclusão em cascata transacional
- **Decisão:** restringir `DELETE /ideas/:id` a moderação via `Authorization: Bearer <MODERATOR_TOKEN>` (`MODERATOR_TOKEN` obrigatório no env); ao excluir ideia, remover também comentários e curtidas na mesma transação MongoDB.
- **Por quê:** simplifica moderação no MVP e evita dados órfãos/inconsistência após exclusão.
- **Refs:** ADR 0007, ADR 0015.

## 6. Modelagem de curtidas e comentários para consistência (idempotência + coleções separadas)
- **Decisão:** armazenar curtidas em coleção própria com unicidade `(ideaId, visitorId)`; `POST/DELETE /ideas/:ideaId/likes` idempotentes; contagem de likes calculada pela coleção de likes. Comentários em coleção separada (`ideaId` ref).
- **Por quê:** evita duplicidade de curtidas, permite descurtir pelo mesmo navegador e mantém contagem/comentários consistentes.
- **Refs:** ADR 0009, ADR 0014, ADR 0015.

## 7. Rate limiting por IP no MVP (proteção básica de abuso)
- **Decisão:** aplicar limites por IP (em memória, instância única): criar ideia `5/10 min`, comentar `10/10 min`, curtir/descurtir `60/min`, exclusão moderada `10/min`.
- **Por quê:** compensar ausência de CAPTCHA com proteção básica contra abuso automatizado no escopo do MVP.
- **Observação:** para produção multi-instância/proxy será necessário ajustar trust-proxy/IP real e storage compartilhado.
- **Refs:** ADR 0015, `README.md`.

## 8. Regras de domínio e comportamento de listagem/comentários
- **Decisão:** campos obrigatórios (`title`, `description`, `author`); limites (título 120, descrição 3000, autor 80, comentário 1000); tags opcionais (trim/colapso de espaços, dedupe case-insensitive preservando acentos/primeira forma, máx. 5 tags, 30 chars).
- **Listagem:** ideias em ordem `newest` por padrão, com `sort=newest|oldest`, filtro por `tag` (uma tag), `limit/offset` (default 20, máx. 50).
- **Comentários:** listagem oldest-first com paginação.
- **Por quê:** garante comportamento previsível da API e regras simples para o frontend consumir.
- **Refs:** ADR 0008, ADR 0009, ADR 0010, ADR 0011.

## 9. Estabilidade de framework: tentativa de NestJS 12 e retorno ao NestJS 11
- **Decisão:** foi testada migração para NestJS 12 (Standard Schema nativo), mas houve falha de runtime na integração com Mongoose/DI; rollback para NestJS 11 com `nestjs-zod`.
- **Por quê:** priorizar estabilidade e entrega do MVP com integração já validada.
- **Refs:** ADR 0012, ADR 0013.
