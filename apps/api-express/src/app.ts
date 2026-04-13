import express, { type Express } from 'express';

import { type CreateListingUseCase, type SearchPropertiesUseCase } from '@repo/application';

import { createListingController } from './controllers/createListingController';
import { createPropertySearchController } from './controllers/createPropertySearchController';
import { errorHandler } from './middleware/errorHandler';

export interface AppDependencies {
  createListingUseCase: CreateListingUseCase;
  searchPropertiesUseCase: SearchPropertiesUseCase;
}

export function createApp(dependencies: AppDependencies): Express {
  const app = express();

  app.use(express.json());
  app.use('/listings', createListingController(dependencies.createListingUseCase));
  app.use(
    '/properties/search',
    createPropertySearchController(dependencies.searchPropertiesUseCase),
  );
  app.use(errorHandler);

  return app;
}
