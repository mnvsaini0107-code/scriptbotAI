import 'server-only';
import { z } from 'zod';

const envSchema = z.object({
  OPENAI_API_KEY: z.string()
    .min(1, 'OPENAI_API_KEY is required')
    .refine(
      (val) => !val.includes('your_openai_api_key_here') && !val.startsWith('your-openai-key'),
      { message: 'OPENAI_API_KEY cannot be a placeholder' }
    ),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build';

// Safe parse process.env
const parsed = envSchema.safeParse({
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || (isBuildTime ? 'dummy-key-for-build' : undefined),
  DATABASE_URL: process.env.DATABASE_URL || 'file:./dev.db',
  NODE_ENV: process.env.NODE_ENV,
});

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.format());
  throw new Error('Invalid environment variables. Please check your .env file.');
}

export const env = parsed.data;
export type Env = z.infer<typeof envSchema>;
