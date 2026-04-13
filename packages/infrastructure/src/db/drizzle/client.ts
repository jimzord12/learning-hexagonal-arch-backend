import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

import { schema } from './schema';

export type AppDatabase = NodePgDatabase<typeof schema>;

export function createPostgresPool(connectionString: string): Pool {
  return new Pool({ connectionString });
}

export function createDatabase(pool: Pool): AppDatabase {
  return drizzle(pool, { schema });
}
