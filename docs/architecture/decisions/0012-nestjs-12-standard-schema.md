# ADR 0012: NestJS 12 com Standard Schema nativo para Zod e OpenAPI

- **Status:** Substituída pela ADR 0013
- **Data:** 2026-12-17
- **Substitui:** ADRs 0002, 0004 e 0005, somente quanto à versão do NestJS e à integração de validação/documentação

## Contexto

As decisões anteriores fixaram NestJS 11 e `nestjs-zod` para validar entradas Zod e gerar documentação OpenAPI. O projeto ainda está no bootstrap da API, e o requisito prioritário é evitar contratos divergentes entre validação e documentação.

O NestJS 12 introduz suporte nativo a Standard Schema nas rotas, na validação, na serialização e na conversão para OpenAPI. Zod implementa Standard Schema e expõe conversão para JSON Schema usada pelo NestJS.

## Decisão

- Atualizar os pacotes NestJS da API para a versão principal 12, mantendo-os alinhados entre si.
- Continuar usando Zod, mas integrar os schemas diretamente aos decorators de rota com a opção `schema` e `StandardSchemaValidationPipe`.
- Usar os mesmos schemas Zod como origem da documentação de requisição no OpenAPI gerado por `@nestjs/swagger`.
- Remover `nestjs-zod` e os DTOs de classe derivados por `createZodDto`; os tipos TypeScript serão inferidos dos schemas Zod.
- Usar `environmentSchema` diretamente na validação do `ConfigModule` oferecida pelo NestJS 12.
- Adotar Node.js 24.15 ou superior na linha 24 para atender de forma uniforme aos requisitos do runtime, CLI e Jest com os pacotes ESM do NestJS 12.
- Manter o formato CommonJS do projeto neste momento; migrar a aplicação para ESM não é requisito da atualização.

## Alternativas consideradas

- Permanecer no NestJS 11 e manter `nestjs-zod`, conforme as ADRs anteriores.
- Permanecer no NestJS 11 e escrever integração própria entre Zod e OpenAPI.
- Usar DTOs com `class-validator` e metadados Swagger separados dos schemas Zod.

## Justificativa

A integração nativa reduz a dependência de um adaptador para validar requisições e produzir schemas OpenAPI. Um schema Zod pode definir validação, inferência de tipos e formato documentado de entrada, reduzindo a chance de divergência. O projeto está numa fase inicial, portanto o custo da atualização é menor do que seria após a expansão da API.

## Consequências

- Os pacotes `@nestjs/*`, o CLI, `@nestjs/testing` e TypeScript precisam permanecer em versões compatíveis com NestJS 12; TypeScript 6 é requerido pelas ferramentas de schematics da versão 12.
- Jest permanece como executor de testes. O Node.js usado para testes deve ser 24.9 ou superior para carregar os pacotes ESM do NestJS 12, e a execução usa `--experimental-vm-modules` para o ambiente VM do Jest. Node.js 24.15+ também atende ao requisito mais alto da CLI na linha 24.
- A integração de cada schema com a validação e o OpenAPI será coberta por teste, incluindo a forma como schemas transformados são apresentados como entrada.
- Schemas de entrada e documentação de requisições passam a ter uma fonte única. Os formatos de resposta continuam precisando ser documentados e avaliados separadamente.
- A aplicação não migra para ESM nesta etapa; o runtime CommonJS deve ser validado na versão mínima de Node.js adotada.
- O NestJS 12 adiciona recursos e mudanças de major que exigem revisão de compatibilidade de dependências e testes.
