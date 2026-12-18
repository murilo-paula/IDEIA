import { z } from "zod";

export const environmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  MONGODB_URI: z.string().url(),
  LIKE_COOKIE_SECRET: z.string().min(32),
  MODERATOR_TOKEN: z.string().min(32),
  WEB_ORIGIN: z.string().min(1).default("http://localhost:5173"),
});

export type Environment = z.infer<typeof environmentSchema>;

export function validateEnvironment(config: Record<string, unknown>): Environment {
  return environmentSchema.parse(config);
}
