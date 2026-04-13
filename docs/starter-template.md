Below is a **single, self-contained Markdown document** that compresses the entire session into a clean technical specification plus starter architecture plus code samples.
It is designed so your AI Coding Agent can scaffold the whole repo from it.

The examples below are intentionally aligned with modern TypeScript backend practices and the core hexagonal rules:

- Domain code does not depend on frameworks or databases
- Application use cases depend on ports, not adapters
- Infrastructure adapters implement those ports
- HTTP validation and error mapping stay at the edges
- Value objects enforce business invariants inside the domain

---

# **Hexagonal Architecture – TypeScript Starter Template (Express + Zod + Drizzle + Postgres + Vitest)**

This document defines:

- Folder structure (full hexagonal layout)
- Domain layer (entities, value objects, outbound ports)
- Application layer (commands and use cases)
- Infrastructure layer (Express adapters, Drizzle adapters, config)
- Docker Compose (Postgres)
- Example use cases:
  - `CreateListing`
  - `SearchProperties`
- Initial Vitest tests

---

# **1. Project Structure**

```
src/
  domain/
    entities/
      Listing.ts
      Property.ts
    ports/
      ListingRepositoryPort.ts
      PropertySearchPort.ts
    value-objects/
      Address.ts
      Price.ts
  application/
    commands/
      CreateListingCommand.ts
      SearchPropertiesCommand.ts
    use-cases/
      CreateListingUseCase.ts
      SearchPropertiesUseCase.ts
  infrastructure/
    config/
      env.ts
    db/
      drizzle/
        drizzle.ts
        ListingRepository.ts
        PropertySearchRepository.ts
        schema.ts
    http/
      express/
        app.ts
        server.ts
        controllers/
          ListingController.ts
          PropertySearchController.ts
        middleware/
          errorHandler.ts
  shared/
    errors/
      DomainError.ts
      NotFoundError.ts

tests/
  application/
  integration/

docker-compose.yml
drizzle.config.ts
package.json
tsconfig.json
```

---

# **2. Domain Layer**

The domain is framework-free. It owns business invariants and should remain stable even if the HTTP framework or database changes.

## **2.1 Shared Errors**

### `DomainError.ts`

```ts
export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
  }
}
```

### `NotFoundError.ts`

```ts
export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}
```

---

## **2.2 Entities**

### `Listing.ts`

```ts
import { DomainError } from '../../shared/errors/DomainError';
import { Price } from '../value-objects/Price';

export class Listing {
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly price: Price,
    public readonly propertyId: string,
    public readonly createdAt: Date = new Date(),
  ) {
    if (title.trim().length === 0) {
      throw new DomainError('Listing title is required');
    }

    if (propertyId.trim().length === 0) {
      throw new DomainError('Property id is required');
    }
  }
}
```

### `Property.ts`

```ts
import { Address } from '../value-objects/Address';
import { DomainError } from '../../shared/errors/DomainError';

export class Property {
  constructor(
    public readonly id: string,
    public readonly address: Address,
    public readonly squareMeters: number,
  ) {
    if (squareMeters <= 0) {
      throw new DomainError('Square meters must be greater than zero');
    }
  }
}
```

---

## **2.3 Value Objects**

### `Price.ts`

```ts
import { DomainError } from '../../shared/errors/DomainError';

export class Price {
  constructor(public readonly value: number) {
    if (!Number.isFinite(value) || value <= 0) {
      throw new DomainError('Invalid price');
    }
  }
}
```

### `Address.ts`

```ts
import { DomainError } from '../../shared/errors/DomainError';

export class Address {
  constructor(public readonly value: string) {
    const normalized = value.trim();

    if (normalized.length < 3) {
      throw new DomainError('Invalid address');
    }

    this.value = normalized;
  }
}
```

---

## **2.4 Outbound Ports**

These ports are owned by the core application. Infrastructure adapters implement them.

### `ListingRepositoryPort.ts`

```ts
import { Listing } from '../entities/Listing';

export interface ListingRepositoryPort {
  create(listing: Listing): Promise<void>;
  findById(id: string): Promise<Listing | null>;
}
```

### `PropertySearchPort.ts`

```ts
import { Property } from '../entities/Property';

export interface PropertySearchPort {
  search(term: string): Promise<Property[]>;
}
```

---

# **3. Application Layer**

Use cases orchestrate business flows. They depend only on domain types and ports.

## **3.1 Commands**

### `CreateListingCommand.ts`

```ts
export interface CreateListingCommand {
  title: string;
  price: number;
  propertyId: string;
}
```

### `SearchPropertiesCommand.ts`

```ts
export interface SearchPropertiesCommand {
  term: string;
}
```

---

## **3.2 Use Cases**

### `CreateListingUseCase.ts`

```ts
import { randomUUID } from 'node:crypto';
import { CreateListingCommand } from '../commands/CreateListingCommand';
import { Listing } from '../../domain/entities/Listing';
import { ListingRepositoryPort } from '../../domain/ports/ListingRepositoryPort';
import { Price } from '../../domain/value-objects/Price';

export class CreateListingUseCase {
  constructor(private readonly repo: ListingRepositoryPort) {}

  async execute(input: CreateListingCommand): Promise<Listing> {
    const listing = new Listing(
      randomUUID(),
      input.title.trim(),
      new Price(input.price),
      input.propertyId.trim(),
    );

    await this.repo.create(listing);
    return listing;
  }
}
```

### `SearchPropertiesUseCase.ts`

```ts
import { SearchPropertiesCommand } from '../commands/SearchPropertiesCommand';
import { Property } from '../../domain/entities/Property';
import { PropertySearchPort } from '../../domain/ports/PropertySearchPort';

export class SearchPropertiesUseCase {
  constructor(private readonly searchRepo: PropertySearchPort) {}

  async execute(input: SearchPropertiesCommand): Promise<Property[]> {
    return this.searchRepo.search(input.term.trim());
  }
}
```

---

# **4. Infrastructure Layer**

Infrastructure contains adapters. This is where frameworks, databases, transport details, and runtime configuration live.

## **4.1 Runtime Config**

### `env.ts`

```ts
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().url(),
});

export const env = envSchema.parse(process.env);
```

---

## **4.2 Drizzle Setup**

### `drizzle.ts`

```ts
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { env } from '../../config/env';

const pool = new Pool({ connectionString: env.DATABASE_URL });

export const db = drizzle(pool);
```

### `schema.ts`

```ts
import { integer, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core';

export const listings = pgTable('listings', {
  id: varchar('id', { length: 255 }).primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  price: integer('price').notNull(),
  propertyId: varchar('property_id', { length: 255 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const properties = pgTable('properties', {
  id: varchar('id', { length: 255 }).primaryKey(),
  address: varchar('address', { length: 255 }).notNull(),
  squareMeters: integer('square_meters').notNull(),
});
```

### `ListingRepository.ts`

```ts
import { eq } from 'drizzle-orm';
import { Listing } from '../../../domain/entities/Listing';
import { ListingRepositoryPort } from '../../../domain/ports/ListingRepositoryPort';
import { Price } from '../../../domain/value-objects/Price';
import { db } from './drizzle';
import { listings } from './schema';

export class DrizzleListingRepository implements ListingRepositoryPort {
  async create(listing: Listing): Promise<void> {
    await db.insert(listings).values({
      id: listing.id,
      title: listing.title,
      price: listing.price.value,
      propertyId: listing.propertyId,
      createdAt: listing.createdAt,
    });
  }

  async findById(id: string): Promise<Listing | null> {
    const result = await db.select().from(listings).where(eq(listings.id, id)).limit(1);
    const row = result[0];

    if (!row) {
      return null;
    }

    return new Listing(row.id, row.title, new Price(row.price), row.propertyId, row.createdAt);
  }
}
```

### `PropertySearchRepository.ts`

```ts
import { ilike } from 'drizzle-orm';
import { Property } from '../../../domain/entities/Property';
import { PropertySearchPort } from '../../../domain/ports/PropertySearchPort';
import { Address } from '../../../domain/value-objects/Address';
import { db } from './drizzle';
import { properties } from './schema';

export class DrizzlePropertySearchRepository implements PropertySearchPort {
  async search(term: string): Promise<Property[]> {
    const rows = await db
      .select()
      .from(properties)
      .where(ilike(properties.address, `%${term}%`));

    return rows.map((row) => new Property(row.id, new Address(row.address), row.squareMeters));
  }
}
```

---

## **4.3 Express Controllers**

### `controllers/ListingController.ts`

```ts
import { NextFunction, Request, Response, Router } from 'express';
import { z } from 'zod';
import { CreateListingUseCase } from '../../../application/use-cases/CreateListingUseCase';

const createListingSchema = z.object({
  title: z.string().trim().min(1),
  price: z.coerce.number().positive(),
  propertyId: z.string().trim().min(1),
});

export function createListingController(createUseCase: CreateListingUseCase): Router {
  const router = Router();

  router.post('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = createListingSchema.parse(req.body);
      const listing = await createUseCase.execute(data);

      res.status(201).json({
        id: listing.id,
        title: listing.title,
        price: listing.price.value,
        propertyId: listing.propertyId,
        createdAt: listing.createdAt,
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
```

### `controllers/PropertySearchController.ts`

```ts
import { NextFunction, Request, Response, Router } from 'express';
import { z } from 'zod';
import { SearchPropertiesUseCase } from '../../../application/use-cases/SearchPropertiesUseCase';

const searchPropertiesSchema = z.object({ term: z.string().trim().min(2) });

export function createPropertySearchController(searchUseCase: SearchPropertiesUseCase): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { term } = searchPropertiesSchema.parse(req.query);
      const results = await searchUseCase.execute({ term });

      res.json(
        results.map((property) => ({
          id: property.id,
          address: property.address.value,
          squareMeters: property.squareMeters,
        })),
      );
    } catch (error) {
      next(error);
    }
  });

  return router;
}
```

### `middleware/errorHandler.ts`

```ts
import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { DomainError } from '../../../../shared/errors/DomainError';
import { NotFoundError } from '../../../../shared/errors/NotFoundError';

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (error instanceof ZodError) {
    res.status(400).json({ message: 'Invalid request', details: error.flatten() });
    return;
  }

  if (error instanceof NotFoundError) {
    res.status(404).json({ message: error.message });
    return;
  }

  if (error instanceof DomainError) {
    res.status(422).json({ message: error.message });
    return;
  }

  res.status(500).json({ message: 'Internal server error' });
}
```

---

## **4.4 Express Composition Root**

### `app.ts`

```ts
import express from 'express';
import { CreateListingUseCase } from '../../../application/use-cases/CreateListingUseCase';
import { SearchPropertiesUseCase } from '../../../application/use-cases/SearchPropertiesUseCase';
import { DrizzleListingRepository } from '../../db/drizzle/ListingRepository';
import { DrizzlePropertySearchRepository } from '../../db/drizzle/PropertySearchRepository';
import { createListingController } from './controllers/ListingController';
import { createPropertySearchController } from './controllers/PropertySearchController';
import { errorHandler } from './middleware/errorHandler';

export function createApp() {
  const app = express();

  const listingRepo = new DrizzleListingRepository();
  const propertySearchRepo = new DrizzlePropertySearchRepository();

  app.use(express.json());

  app.use('/listings', createListingController(new CreateListingUseCase(listingRepo)));
  app.use(
    '/properties/search',
    createPropertySearchController(new SearchPropertiesUseCase(propertySearchRepo)),
  );

  app.use(errorHandler);

  return app;
}
```

### `server.ts`

```ts
import { env } from '../../config/env';
import { createApp } from './app';

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`API running on port ${env.PORT}`);
});
```

---

# **5. Docker Compose (Postgres)**

### `docker-compose.yml`

```yml
services:
  db:
    image: postgres:16
    restart: unless-stopped
    ports:
      - '5432:5432'
    environment:
      POSTGRES_USER: ${POSTGRES_USER:-app}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-app}
      POSTGRES_DB: ${POSTGRES_DB:-realestate}
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U ${POSTGRES_USER:-app} -d ${POSTGRES_DB:-realestate}']
      interval: 10s
      timeout: 5s
      retries: 5
    volumes:
      - postgres-data:/var/lib/postgresql/data

volumes:
  postgres-data:
```

---

# **6. Vitest Tests**

### `tests/application/CreateListingUseCase.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import { CreateListingUseCase } from '../../src/application/use-cases/CreateListingUseCase';
import { Listing } from '../../src/domain/entities/Listing';
import { ListingRepositoryPort } from '../../src/domain/ports/ListingRepositoryPort';

class FakeRepo implements ListingRepositoryPort {
  items: Listing[] = [];

  async create(listing: Listing): Promise<void> {
    this.items.push(listing);
  }

  async findById(_id: string): Promise<Listing | null> {
    return null;
  }
}

describe('CreateListingUseCase', () => {
  it('creates a listing', async () => {
    const repo = new FakeRepo();
    const useCase = new CreateListingUseCase(repo);

    const result = await useCase.execute({
      title: 'Nice House',
      price: 200000,
      propertyId: 'prop123',
    });

    expect(repo.items).toHaveLength(1);
    expect(result.title).toBe('Nice House');
    expect(result.price.value).toBe(200000);
  });
});
```

### `tests/application/SearchPropertiesUseCase.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import { SearchPropertiesUseCase } from '../../src/application/use-cases/SearchPropertiesUseCase';
import { Property } from '../../src/domain/entities/Property';
import { PropertySearchPort } from '../../src/domain/ports/PropertySearchPort';
import { Address } from '../../src/domain/value-objects/Address';

class FakeSearchRepo implements PropertySearchPort {
  async search(_term: string): Promise<Property[]> {
    return [new Property('1', new Address('Athens Center'), 80)];
  }
}

describe('SearchPropertiesUseCase', () => {
  it('returns search results', async () => {
    const repo = new FakeSearchRepo();
    const useCase = new SearchPropertiesUseCase(repo);

    const results = await useCase.execute({ term: 'Athens' });

    expect(results).toHaveLength(1);
    expect(results[0].address.value).toBe('Athens Center');
  });
});
```

---

# **7. Why This Version Better Fits Hexagonal Architecture**

- Domain entities now use value objects instead of bypassing them
- Ports include their imports and are explicitly outbound dependencies
- Repositories use modern Drizzle query helpers and consistent field names
- HTTP adapters create routers per controller factory and delegate all errors to middleware
- App creation is separated from server startup, which improves testability and composition
- Runtime configuration lives in infrastructure instead of being hardcoded in the HTTP entry point

---

# **This document now contains a scaffold-ready baseline:**

- Hexagonal folder layout
- Domain entities, value objects, and outbound ports
- Application commands and use cases
- Infrastructure adapters for Express, Zod, Drizzle, and Postgres
- Docker Compose for local Postgres
- Minimal Vitest tests aligned with the domain model

If you want, I can also generate:

- a full `package.json`
- Drizzle migration scripts
- a bootstrap script for seeding data
- GitHub Actions CI (Vitest + Drizzle)
- a simplified or expanded version of this starter template
