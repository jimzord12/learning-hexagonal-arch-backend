import { newDb } from 'pg-mem';
import type { Pool } from 'pg';

import { createDatabase, type AppDatabase } from '@repo/infrastructure';
import { bootstrapSchemaSql } from './schemaSql';

export interface TestDatabase {
  db: AppDatabase;
  pool: Pool;
  close(): Promise<void>;
}

interface PgMemoryAdapter {
  Pool: new () => Pool;
}

export async function createTestDatabase(): Promise<TestDatabase> {
  const memoryDb = newDb({ autoCreateForeignKeyIndices: true });

  const adapter = memoryDb.adapters.createPg() as PgMemoryAdapter;
  const pool = new adapter.Pool();

  for (const statement of bootstrapSchemaSql) {
    await pool.query(statement);
  }

  return {
    db: createDatabase(pool),
    pool,
    async close() {
      await pool.end();
    },
  };
}
