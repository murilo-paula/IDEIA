# ADR 0007: Interações anônimas e operações de moderação

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

O mural será público e não terá contas de usuários no MVP. Ainda assim, precisa registrar curtidas, limitar abuso básico e impedir que visitantes comuns excluam ideias.

## Decisão

- Curtidas usarão um identificador anônimo armazenado em cookie; o registro da curtida ficará no MongoDB e será único por identificador e ideia.
- A exclusão de ideias será restrita à moderação por uma chave configurada no ambiente.
- Operações públicas de escrita receberão limitação de requisições com `@nestjs/throttler`.
- Não haverá CAPTCHA no MVP.

## Alternativas consideradas

- Exigir autenticação de todos os usuários.
- Confiar em uma lista de curtidas mantida somente no cookie.
- Permitir que qualquer visitante exclua ideias.
- Adicionar CAPTCHA já na primeira versão.

## Justificativa

A decisão preserva a publicação pública sem contas, impede duplicatas acidentais de curtida no mesmo navegador e reserva ações destrutivas à moderação, com uma proteção básica contra abuso.

## Consequências e limites

- O cookie identifica um navegador, não uma pessoa. Apagá-lo ou trocar de navegador permite uma nova curtida.
- A chave de moderação é um segredo compartilhado; não identifica moderadores individualmente nem oferece trilha de auditoria por pessoa.
- O nome informado ao publicar ou comentar não representa identidade verificada.
- Atributos, duração e rotação do cookie e da chave, além dos limites exatos de requisições, serão definidos na implementação e documentados.
- As proteções reduzem abuso básico, mas não garantem resistência a automação ou evasão deliberada.
