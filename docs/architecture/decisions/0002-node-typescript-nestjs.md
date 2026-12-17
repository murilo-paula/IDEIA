# ADR 0002: Node.js, TypeScript e NestJS 11

- **Status:** Substituída pela ADR 0013
- **Data:** 2026-12-16

## Contexto

O backend precisa de uma estrutura que facilite a separação de responsabilidades e permita aprofundar conhecimentos de arquitetura NestJS. O desenvolvedor já conhece NestJS e quer avançar até dominá-lo.

A integração selecionada para Zod e Swagger declara compatibilidade com NestJS 11; por isso, a versão principal do framework também é uma decisão de compatibilidade.

## Decisão

Usar Node.js como runtime, TypeScript como linguagem e NestJS 11 como framework HTTP. A versão 11 foi escolhida para manter compatibilidade com `nestjs-zod` e `@nestjs/swagger` 11, em vez de adotar NestJS 12 e criar uma integração própria neste momento.

## Alternativas consideradas

- Express ou Fastify diretamente, com convenções definidas pelo projeto.
- NestJS 12 com uma integração Zod/OpenAPI própria ou alternativa.

## Justificativa

NestJS oferece módulos, controllers, providers e injeção de dependências, conceitos alinhados ao objetivo de aprendizado e à organização da API. Permanecer na versão 11 permite usar a integração escolhida para Zod e Swagger sem contornar incompatibilidades de versões.

## Consequências

- A aplicação terá mais estrutura e conceitos que uma API Express mínima.
- A equipe deve seguir os padrões do NestJS sem criar camadas desnecessárias.
- Uma futura atualização para NestJS 12 exigirá reavaliar a compatibilidade de `nestjs-zod` e Swagger.
- A versão de Node.js observada no ambiente local não define, por si só, a versão mínima de produção; esse requisito será configurado após validar o projeto.
