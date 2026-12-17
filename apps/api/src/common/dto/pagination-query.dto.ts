import { z } from "zod";

export const paginationQuerySchema = z.object({
  limit: z
    .coerce.number()
    .int()
    .min(1)
    .max(50)
    .default(20)
    .describe("Itens por página (padrão 20, máximo 50)"),
  offset: z
    .coerce.number()
    .int()
    .min(0)
    .default(0)
    .describe("Quantidade de itens a ignorar (padrão 0)"),
});
