import { CreateListingUseCase, SearchPropertiesUseCase } from '@repo/application';
import {
  DrizzleListingRepository,
  DrizzlePropertySearchRepository,
  createDatabase,
  createPostgresPool,
} from '@repo/infrastructure';

import { createApp } from './app';
import { parseEnv } from './env';

const env = parseEnv(process.env);
const pool = createPostgresPool(env.DATABASE_URL);
const db = createDatabase(pool);

const appDependecies = {
  createListingUseCase: new CreateListingUseCase(new DrizzleListingRepository(db)),
  searchPropertiesUseCase: new SearchPropertiesUseCase(new DrizzlePropertySearchRepository(db)),
}

const app = createApp(appDependecies);

app.listen(env.PORT, () => {
  console.log(`Express API running on port ${env.PORT}`);
});
