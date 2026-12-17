import { createZodDto } from "nestjs-zod";
import { z } from "zod";

export const CreateCommentSchema = z.object({
  author: z
    .string()
    .trim()
    .min(1, "O nome do autor é obrigatório")
    .max(80, "O nome do autor deve ter no máximo 80 caracteres"),
  content: z
    .string()
    .trim()
    .min(1, "O comentário é obrigatório")
    .max(1000, "O comentário deve ter no máximo 1000 caracteres"),
});

export class CreateCommentDto extends createZodDto(CreateCommentSchema) {}
