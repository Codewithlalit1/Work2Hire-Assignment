import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { z } from 'zod';

const schema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  CLIENT_ORIGIN: z.url().default('http://localhost:5173'),
  GEMINI_API_KEY: z.string().trim().min(1),
  GEMINI_MODEL: z.string().trim().min(1).default('gemini-2.5-flash'),
});

export function loadConfig() {
  const envFile = fileURLToPath(new URL('../.env', import.meta.url));
  if (existsSync(envFile)) process.loadEnvFile(envFile);
  const config = schema.safeParse(process.env);
  if (!config.success) {
    const keys = config.error.issues.map((issue) => issue.path.join('.')).join(', ');
    throw new Error(`Check server/.env. Missing or invalid settings: ${keys}`);
  }
  return config.data;
}
