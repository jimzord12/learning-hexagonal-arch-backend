import dotenv from 'dotenv';
import type { AppEnv } from './schema';
import { envSchema } from './schema';

dotenv.config({ path: '.env.local' });

export function parseEnv(source: NodeJS.ProcessEnv): AppEnv {
  return envSchema.parse(source);
}
