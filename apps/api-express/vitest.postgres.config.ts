import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.postgres.integration.test.ts'],
    exclude: [],
  },
});
