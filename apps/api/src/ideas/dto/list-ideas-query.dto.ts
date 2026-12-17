import { createZodDto } from "nestjs-zod";
import { z } from "zod";
import { paginationQuerySchema } from "../../common/dto/pagination-query.dto";

const normalizedTagQuerySchema = z
  .string()
  .trim()
  .min(1, "A tag não pode ficar vazia")
  .max(30, "A tag deve ter no máximo 30 caracteres")
  .transform((tag) => tag.replace(/\s+/gu, " "));

export const ListIdeasQuerySchema = paginationQuerySchema.extend({
  tag: normalizedTagQuerySchema.optional(),
  sort: z.enum(["newest", "oldest"]).default("newest"),
});

export class ListIdeasQueryDto extends createZodDto(ListIdeasQuerySchema) {}
