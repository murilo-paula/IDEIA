# Decisões do Backend (MVP) — IDEIA

Resumo das decisões mais importantes tomadas na construção do backend, ordenadas por prioridade (da mais importante para a menos importante). Para cada decisão, este documento registra a opção escolhida, como ela difere das alternativas e quais problemas ela resolve/corrige.

## 1. Backend-first em monorepo com npm workspaces
- **Opção escolhida:** desenvolver primeiro o backend (frontend depois) em um monorepo com npm workspaces (`apps/api`, `packages/shared` reservado, `docs/architecture/decisions`), com Node.js + TypeScript + NestJS 11 e testes com Jest.
- **Diferença para as demais opções:**
  - **Repositórios separados:** isolariam API e frontend, mas exigiriam coordenação extra de versionamento/contratos desde o início.
  - **Monorepo sem workspaces:** manteria tudo junto, mas sem instalação/lockfile coordenados por workspace.
  - **Compartilhar contratos desde o início (`packages/shared` já ativo):** anteciparia abstrações antes de haver frontend/uso real.
- **Problemas que resolve/corrige:**
  - Evita dispersão de código e decisões enquanto o produto ainda está sendo validado.
  - Permite validar a API (regras, persistência e testes) antes de construir a interface.
  - Reduz acoplamento prematuro: o workspace compartilhado só entra quando houver necessidade concreta.
  - Simplifica setup local com um único repositório, um lockfile e scripts na raiz.

## 2. Persistência em MongoDB/Mongoose com replica set local (`rs0`)
- **Opção escolhida:** usar MongoDB com Mongoose (`@nestjs/mongoose`) e, em desenvolvimento/local, rodar MongoDB em nó único com replica set `rs0` (Docker Compose com healthcheck/init).
- **Diferença para as demais opções:**
  - **PostgreSQL + ORM/query builder:** modelaria relações de forma relacional direta, mas não atenderia ao objetivo de aprendizado definido para o projeto.
  - **MongoDB sem ODM:** daria mais controle baixo nível, mas exigiria mais código manual para schema, mapeamento e integração com NestJS.
  - **MongoDB standalone (sem replica set):** seria mais simples de subir, porém não suportaria transações multi-documento.
- **Problemas que resolve/corrige:**
  - Resolve a necessidade de persistência do domínio (ideias, comentários, curtidas) com integração clara ao NestJS.
  - Corrige o bloqueio técnico de transações no Mongo local: sem `rs0`, a exclusão moderada em cascata não poderia ser atômica.
  - Garante base para consistência na exclusão de ideia + comentários + curtidas na mesma operação.
  - Dá estrutura de schema/índices no código (Mongoose), reduzindo erro de modelagem e consulta.

## 3. Contrato de API com Zod + OpenAPI/Swagger (e retorno ao NestJS 11)
- **Opção escolhida:** validar entrada e configuração com Zod, expor documentação OpenAPI/Swagger (`/docs`) e usar NestJS 11 com `nestjs-zod` (`createZodDto`, `ZodValidationPipe`, `cleanupOpenApiDoc`).
- **Diferença para as demais opções:**
  - **NestJS 12 com Standard Schema nativo (tentativa ADR 0012):** reduziria dependência de adaptador, mas no projeto causou falha de runtime por conflito de versões/dependências com Mongoose (`ModuleRef` duplicado), impedindo inicialização real com MongoDB.
  - **Validação manual por endpoint:** aumentaria código repetido e risco de regras inconsistentes.
  - **`class-validator`/DTOs separados do schema:** exigiria manter validação e documentação em estruturas diferentes, com maior chance de divergência.
- **Problemas que resolve/corrige:**
  - Corrige o problema de bootstrap/runtime encontrado na migração para NestJS 12 (API não iniciava com MongoDB) ao retornar para uma combinação compatível.
  - Evita divergência entre validação e contrato documentado, pois os schemas orientam ambos.
  - Garante falha rápida de configuração (`.env`) com mensagens de validação (ex.: segredos/URI/porta inválidos).
  - Facilita integração do frontend e testes manuais com Swagger, reduzindo ambiguidade de payload.

## 4. Identidade anônima por cookie assinado para curtidas (sem CAPTCHA no MVP)
- **Opção escolhida:** identificar o navegador por cookie assinado `ideia_visitor_id` (UUID v4), `HttpOnly`, `SameSite=Lax`, `Secure` em produção, validade de 1 ano, segredo `LIKE_COOKIE_SECRET`; sem CAPTCHA no MVP.
- **Diferença para as demais opções:**
  - **Cookie sem assinatura:** simples, mas facilmente adulterável (qualquer valor poderia simular outro visitante).
  - **Guardar lista de visitantes dentro do documento da ideia:** faria o documento crescer sem limite e complicaria atualizações.
  - **Autenticação de usuário/login:** resolveria melhor identidade real, mas está fora do escopo do MVP.
  - **CAPTCHA:** adicionaria barreira anti-bot, mas também complexidade/atrito não previstos para o MVP.
- **Problemas que resolve/corrige:**
  - Resolve a limitação de curtidas por navegador sem exigir cadastro.
  - Corrige o risco de adulteração simples do identificador (assinatura valida integridade do cookie).
  - Evita crescimento ilimitado do documento de ideia ao separar curtidas em coleção própria.
  - Mantém o MVP utilizável com proteção básica proporcional ao escopo (rate limit + identificação por cookie).

## 5. Exclusão moderada com token e cascata transacional
- **Opção escolhida:** proteger `DELETE /ideas/:id` com `Authorization: Bearer <MODERATOR_TOKEN>` (`MODERATOR_TOKEN` obrigatório no env) e excluir em transação MongoDB a ideia + comentários + curtidas.
- **Diferença para as demais opções:**
  - **Exclusão pública/sem controle:** deixaria o mural vulnerável a remoções indevidas.
  - **Exclusão apenas da ideia (sem cascata):** manteria comentários/curtidas órfãos no banco.
  - **Cascata em múltiplas operações sem transação:** poderia falhar no meio e deixar dados parcialmente removidos.
  - **Autenticação completa com papéis/perfis:** mais robusta, porém complexa demais para o MVP.
- **Problemas que resolve/corrige:**
  - Corrige o risco de dados órfãos (comentários/curtidas sem ideia).
  - Corrige o risco de inconsistência parcial em falhas durante a exclusão.
  - Resolve o requisito de moderação mínima sem implementar um sistema completo de contas.
  - Evita exposição acidental por configuração ausente ao exigir `MODERATOR_TOKEN` no startup.

## 6. Curtidas e comentários modelados para consistência
- **Opção escolhida:** curtidas em coleção `likes` com índice único `(ideaId, visitorId)`; endpoints de curtir/descurtir idempotentes; contagem calculada a partir da coleção de likes. Comentários em coleção separada `comments` com referência `ideaId`.
- **Diferença para as demais opções:**
  - **Curtir incrementando contador na ideia (sem registro de identidade):** não impediria curtidas repetidas pelo mesmo navegador.
  - **Embutir curtidores/comentários no documento da ideia:** aumentaria o documento indefinidamente e criaria concorrência/limites de crescimento.
  - **Comentários sem paginação/ordem definida:** dificultaria consumo previsível pelo frontend.
- **Problemas que resolve/corrige:**
  - Resolve duplicidade de curtida por navegador (unicidade por ideia + visitante).
  - Corrige inconsistência entre "estado curtido" e contador ao usar registros de like como fonte de verdade.
  - Permite "descurtir" (toggle real) mantendo idempotência.
  - Evita documentos de ideia inflando com comentários; mantém consulta/paginação de comentários simples.

## 7. Rate limit por IP no MVP (proteção básica)
- **Opção escolhida:** aplicar limitação por IP em memória (instância única) com `@nestjs/throttler`: criar ideia `5/10 min`, comentar `10/10 min`, curtir/descurtir `60/min`, exclusão moderada `10/min`.
- **Diferença para as demais opções:**
  - **Sem rate limit:** deixaria endpoints públicos expostos a abuso automatizado básico.
  - **CAPTCHA/WAF/antifraude avançado:** mais forte, porém com custo e complexidade maiores que o necessário no MVP.
  - **Rate limit distribuído (Redis/store compartilhado):** mais adequado para múltiplas instâncias, mas desnecessário no estágio atual.
- **Problemas que resolve/corrige:**
  - Reduz spam e rajadas de requisições em endpoints sensíveis (publicação, comentários, likes e moderação).
  - Compensa parcialmente a ausência de autenticação/CAPTCHA no MVP.
  - Protege o backend com configuração simples e localizada por endpoint.
  - Deixa explícito o trade-off: em produção multi-instância/proxy será preciso storage compartilhado e confiança correta no IP real.

## 8. Regras de domínio e comportamento previsível de listagem
- **Opção escolhida:** validar campos obrigatórios (`title`, `description`, `author`) com limites (120/3000/80/1000); tags opcionais (trim, colapso de espaços, dedupe case-insensitive preservando acentos/primeira forma, máx. 5 tags, 30 chars); listagem de ideias com `sort=newest|oldest`, filtro por `tag`, `limit/offset` (default 20, máx. 50); comentários oldest-first com paginação.
- **Diferença para as demais opções:**
  - **Aceitar payloads soltos (sem limites/normalização):** geraria dados inconsistentes e UX ruim.
  - **Tags case-sensitive ou sem dedupe:** criaria duplicidades visuais/lógicas (`Produto`, `produto`, `  produto  `).
  - **Listagem sem paginação/ordem padrão:** prejudicaria desempenho e tornaria a UI imprevisível.
- **Problemas que resolve/corrige:**
  - Corrige inconsistências de entrada (espaços, tags duplicadas, tamanhos excessivos).
  - Evita crescimento descontrolado de payloads e documentos.
  - Garante respostas previsíveis para o frontend (ordem, paginação e filtros).
  - Melhora a qualidade dos dados para busca/filtro por tag sem complexidade extra.

## 9. CORS com credenciais para integração frontend-backend (ajuste de integração)
- **Opção escolhida:** habilitar CORS no backend com `credentials: true` e origem configurável por `WEB_ORIGIN` (default `http://localhost:5173`), mantendo o cookie de curtida com `withCredentials` no frontend.
- **Diferença para as demais opções:**
  - **CORS totalmente aberto sem credenciais:** não resolveria o envio/recebimento do cookie de curtida.
  - **Liberar qualquer origem com credenciais:** inseguro e incompatível com as regras de CORS do navegador.
  - **Servir frontend e API sempre na mesma origem desde já:** simplifica cookie, mas não elimina a necessidade de configuração para ambientes separados.
- **Problemas que resolve/corrige:**
  - Corrige o bloqueio de navegador ao consumir a API a partir do frontend em outra origem (Vite em `5173`).
  - Permite que o cookie assinado de curtidas funcione no fluxo real do navegador.
  - Torna a origem permitida configurável por ambiente (`WEB_ORIGIN`) sem hardcode.
  - Preserva uma configuração padrão funcional para desenvolvimento local.
