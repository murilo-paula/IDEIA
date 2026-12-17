# ADR 0004: Zod para validação de entrada

- **Status:** Substituída pela ADR 0013
- **Data:** 2026-12-16

## Contexto

A API precisa validar os dados recebidos. O desenvolvedor escolheu Zod para aprofundar validação baseada em schemas e considera útil poder compartilhar contratos com o futuro frontend.

## Decisão

Usar Zod para validação em runtime na API, integrado ao NestJS por `nestjs-zod`. O backend sempre validará suas próprias entradas. O possível compartilhamento de schemas com `apps/web` será reavaliado quando o frontend começar; não será presumido nem implementado agora.

## Alternativas consideradas

- DTOs com `class-validator` e `class-transformer`, opção tradicional no NestJS.
- Schemas escritos separadamente em cada aplicação.

## Justificativa

Zod permite validar dados em runtime e derivar tipos TypeScript dos schemas. A integração acrescenta uma camada ao fluxo tradicional do NestJS, mas é uma escolha intencional de aprendizado e pode reduzir duplicação futura quando um contrato realmente precisar ser compartilhado.

## Consequências

- Os schemas Zod serão a referência para validar entradas no backend.
- A validação do frontend, se vier a compartilhar schemas, será complementar e nunca substituirá a validação do servidor.
- Regras que dependem do banco ou do estado do servidor permanecem no backend.
- A configuração de Zod com Swagger deve ser verificada em um endpoint inicial antes de ser replicada.
