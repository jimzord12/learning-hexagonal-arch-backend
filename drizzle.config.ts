import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './packages/infrastructure/src/db/drizzle/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? 'postgres://app:app@localhost:5432/realestate',
  },
});
