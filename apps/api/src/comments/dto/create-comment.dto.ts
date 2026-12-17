import { z } from "zod";

export const CreateCommentSchema = z.object({
  author: z
    .string()
    .trim()
    .min(1, "O nome do autor é obrigatório")
    .max(80, "O nome do autor deve ter no máximo 80 caracteres")
    .describe("Nome informado pelo autor; não representa identidade verificada"),
  content: z
    .string()
    .trim()
    .min(1, "O comentário é obrigatório")
    .max(1000, "O comentário deve ter no máximo 1000 caracteres")
    .describe("Texto do comentário"),
});

export type CreateCommentDto = z.infer<typeof CreateCommentSchema>;
