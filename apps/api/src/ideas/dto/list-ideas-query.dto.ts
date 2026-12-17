import { z } from "zod";
import { paginationQuerySchema } from "../../common/dto/pagination-query.dto";

const normalizedTagQuerySchema = z
  .string()
  .trim()
  .min(1, "A tag não pode ficar vazia")
  .max(30, "A tag deve ter no máximo 30 caracteres")
  .transform((tag) => tag.replace(/\s+/gu, " "))
  .describe("Filtra por uma tag exata, sem diferenciar maiúsculas e minúsculas");

export const ListIdeasQuerySchema = paginationQuerySchema.extend({
  tag: normalizedTagQuerySchema.optional(),
  sort: z
    .enum(["newest", "oldest"])
    .default("newest")
    .describe("Ordem cronológica das ideias"),
});

export type ListIdeasQueryDto = z.infer<typeof ListIdeasQuerySchema>;
