# ADR 0003: MongoDB com Mongoose

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

O IDEIA relaciona ideias, tags, comentários e curtidas. PostgreSQL pode representar essas relações de forma direta, mas o desenvolvedor escolheu MongoDB como objetivo explícito de aprendizado.

## Decisão

Usar MongoDB como banco de dados e Mongoose como ODM na API NestJS, por meio de `@nestjs/mongoose`.

## Alternativas consideradas

- PostgreSQL com um ORM ou query builder.
- MongoDB acessado sem ODM.

## Justificativa

A escolha permite aprofundar modelagem documental e Mongoose em um projeto de portfólio. Mongoose fornece schemas, validações e integração com NestJS. A escolha é principalmente uma decisão de aprendizado; não presume que MongoDB seja automaticamente mais simples para as relações do domínio.

## Consequências

- O desenho de documentos, referências e consultas precisa considerar os padrões de leitura e escrita do mural.
- Comentários e curtidas não devem ser embutidos em listas sem avaliar crescimento e limites de documento.
- Índices serão definidos para consultas frequentes e para regras de unicidade, incluindo a associação entre uma curtida e um identificador anônimo de navegador.
- As decisões de persistência serão cobertas por testes com MongoDB, além de testes unitários das regras de negócio.
