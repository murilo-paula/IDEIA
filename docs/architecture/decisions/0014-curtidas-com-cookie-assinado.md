# ADR 0014: Identificador assinado de navegador para curtidas

- **Status:** Aceita
- **Data:** 2026-12-17
- **Refina:** ADR 0007

## Contexto

O MVP não terá contas. Para evitar curtidas repetidas no mesmo navegador, a API precisa reconhecer um visitante entre requisições. Um cookie sem assinatura pode ser alterado para simular outro identificador.

## Decisão

- A API cria um UUID aleatório quando um navegador envia sua primeira curtida sem identificador válido.
- O UUID é enviado em cookie assinado com `LIKE_COOKIE_SECRET` e armazenado em uma coleção `likes` no MongoDB junto ao ID da ideia.
- O cookie dura um ano e usa `HttpOnly`, `SameSite=Lax` e `Secure` em produção.
- Um índice único em `(ideaId, visitorId)` impede registros duplicados. Repetir a requisição de curtir é idempotente.
- `DELETE /ideas/:ideaId/likes` remove a curtida do navegador atual quando o cookie assinado corresponde a um registro existente; repetir também é idempotente.
- A contagem exibida pela API é calculada a partir dos documentos de curtida, que são a fonte de verdade.

## Alternativas consideradas

- Cookie sem assinatura, mais simples, mas fácil de adulterar.
- Guardar todos os IDs de visitantes dentro do documento da ideia, o que faria uma lista crescer sem limite.
- Usar autenticação de usuários, fora do escopo do MVP.

## Consequências

- `LIKE_COOKIE_SECRET` é obrigatório para iniciar a API e deve ser um segredo aleatório, distinto do `MODERATOR_TOKEN`.
- A assinatura protege a integridade, mas não criptografa o valor nem prova a identidade da pessoa.
- Apagar o cookie, usar outro navegador ou outro dispositivo permite uma nova curtida; não há garantia de uma curtida por pessoa.
- Trocar o segredo invalida os cookies existentes.
- A validade de um ano preserva a restrição entre sessões; atributos de domínio e CORS serão ajustados quando a origem de produção do frontend for definida.
