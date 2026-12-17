import { createZodDto } from "nestjs-zod";
import { z } from "zod";

const normalizedTagQuerySchema = z
  .string()
  .trim()
  .min(1, "A tag não pode ficar vazia")
  .max(30, "A tag deve ter no máximo 30 caracteres")
  .transform((tag) => tag.replace(/\s+/gu, " "));

export const ListIdeasQuerySchema = z.object({
  tag: normalizedTagQuerySchema.optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export class ListIdeasQueryDto extends createZodDto(ListIdeasQuerySchema) {}
