# ADR 0005: OpenAPI com Swagger UI

- **Status:** Substituída pela ADR 0013
- **Data:** 2026-12-16

## Contexto

A API precisa ser documentada e seu contrato deve facilitar testes manuais e a integração posterior com o frontend. A validação de entrada foi definida com Zod.

## Decisão

Documentar a API como OpenAPI e disponibilizar Swagger UI usando `@nestjs/swagger` com a integração oferecida por `nestjs-zod`, nas versões compatíveis com NestJS 11.

## Alternativas consideradas

- Documentação manual no README.
- Decorators e DTOs tradicionais do `@nestjs/swagger` separados dos schemas Zod.
- Adiar a documentação até a integração com o frontend.

## Justificativa

OpenAPI fornece um contrato legível por pessoas e ferramentas. A integração com Zod evita manter, sempre que possível, schemas de validação e documentação duplicados.

## Consequências

- A documentação será atualizada junto dos endpoints.
- O primeiro endpoint servirá para confirmar que schemas, validação e Swagger estão coerentes.
- Se a integração não representar adequadamente um schema, a divergência deverá ser explícita e testada, em vez de silenciosamente duplicada.
