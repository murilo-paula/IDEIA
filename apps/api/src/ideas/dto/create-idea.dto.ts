import { createZodDto } from "nestjs-zod";
import { z } from "zod";

const normalizedTagSchema = z
  .string()
  .trim()
  .min(1, "A tag não pode ficar vazia")
  .max(30, "A tag deve ter no máximo 30 caracteres")
  .transform((tag) => tag.replace(/\s+/gu, " "));

function normalizeTags(tags: string[]): string[] {
  const uniqueTags = new Map<string, string>();

  for (const tag of tags) {
    const comparisonKey = tag.normalize("NFC").toLocaleLowerCase("pt-BR");

    if (!uniqueTags.has(comparisonKey)) {
      uniqueTags.set(comparisonKey, tag);
    }
  }

  return [...uniqueTags.values()];
}

export const CreateIdeaSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "O título é obrigatório")
    .max(120, "O título deve ter no máximo 120 caracteres"),
  description: z
    .string()
    .trim()
    .min(1, "A descrição é obrigatória")
    .max(3000, "A descrição deve ter no máximo 3000 caracteres"),
  author: z
    .string()
    .trim()
    .min(1, "O nome do autor é obrigatório")
    .max(80, "O nome do autor deve ter no máximo 80 caracteres"),
  tags: z
    .array(normalizedTagSchema)
    .max(5, "Uma ideia pode ter no máximo 5 tags")
    .default([])
    .transform(normalizeTags),
});

export class CreateIdeaDto extends createZodDto(CreateIdeaSchema) {}
