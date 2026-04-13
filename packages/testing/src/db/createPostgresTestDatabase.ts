import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { Pool } from 'pg';

import { createDatabase, type AppDatabase } from '@repo/infrastructure';

import { bootstrapSchemaSql } from './schemaSql';

export interface PostgresTestDatabase {
  connectionString: string;
  container: StartedPostgreSqlContainer;
  db: AppDatabase;
  pool: Pool;
  close(): Promise<void>;
  reset(): Promise<void>;
}

async function applySchema(pool: Pool): Promise<void> {
  for (const statement of bootstrapSchemaSql) {
    await pool.query(statement);
  }
}

export async function createPostgresTestDatabase(): Promise<PostgresTestDatabase> {
  const container = await new PostgreSqlContainer('postgres:16')
    .withDatabase('realestate_test')
    .withUsername('app')
    .withPassword('app')
    .start();

  const connectionString = container.getConnectionUri();
  const pool = new Pool({ connectionString });

  await applySchema(pool);

  return {
    connectionString,
    container,
    db: createDatabase(pool),
    pool,
    async close() {
      await pool.end();
      await container.stop();
    },
    async reset() {
      await pool.query('truncate table listings restart identity cascade');
      await pool.query('truncate table properties restart identity cascade');
    },
  };
}
