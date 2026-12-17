# ADR 0013: Retorno ao NestJS 11 e integração Zod com nestjs-zod

- **Status:** Aceita
- **Data:** 2026-12-17
- **Substitui:** ADR 0012; reafirma as decisões das ADRs 0002, 0004 e 0005

## Contexto

A ADR 0012 atualizou o backend para NestJS 12 e substituiu `nestjs-zod` pelo suporte nativo a Standard Schema. Build e testes passaram, mas a inicialização real com MongoDB falhou: o processo carregou NestJS 12 na aplicação e NestJS 11 como peer de `@nestjs/mongoose`, produzindo versões distintas de `ModuleRef` e um erro de resolução de dependência.

## Decisão

- Usar NestJS 11, com os pacotes `@nestjs/*` alinhados à versão principal 11.
- Continuar usando Zod com `nestjs-zod` para validação e integração OpenAPI.
- Usar DTOs gerados por `createZodDto`, `ZodValidationPipe` e `cleanupOpenApiDoc` conforme a integração da versão 11.
- Manter o teste de integração que verifica validação, transformações e documentação Swagger.

## Alternativas consideradas

- Permanecer no NestJS 12 e corrigir a árvore de dependências/peer dependencies até garantir uma única instância de NestJS em runtime.
- Manter NestJS 11 com uma integração Zod/OpenAPI própria.

## Justificativa

A integração nativa do NestJS 12 reduz uma dependência, mas a configuração instalada não iniciou com MongoDB. O NestJS 11 com `nestjs-zod` já havia sido compilado, testado e iniciado com MongoDB neste projeto. Para manter o desenvolvimento incremental e reduzir o risco operacional agora, voltamos à combinação funcional e compatível.

## Consequências

- `nestjs-zod` volta a ser uma dependência direta da API.
- DTOs de requisição voltam a ser classes derivadas dos schemas Zod; validação e documentação continuam baseadas nesses schemas.
- O NestJS 12 não está descartado para sempre. Uma futura migração deverá alinhar e testar todas as dependências peer e demonstrar inicialização real com MongoDB antes de ser considerada concluída.
- As ADRs anteriores são mantidas como histórico; a ADR 0012 fica marcada como substituída por esta decisão.
