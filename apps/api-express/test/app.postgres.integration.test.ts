import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { CreateListingUseCase, SearchPropertiesUseCase } from '@repo/application';
import { DrizzleListingRepository, DrizzlePropertySearchRepository } from '@repo/infrastructure';
import { createPostgresTestDatabase, type PostgresTestDatabase } from '@repo/testing';

import { createApp } from '../src/app';

describe('Express API Postgres integration', () => {
  let testDatabase: PostgresTestDatabase;

  beforeAll(async () => {
    testDatabase = await createPostgresTestDatabase();
  }, 60_000);

  afterAll(async () => {
    await testDatabase.close();
  });

  beforeEach(async () => {
    await testDatabase.reset();
    await testDatabase.pool.query(
      "insert into properties (id, address, square_meters) values ('prop123', 'Athens Center', 80)",
    );
  });

  it('creates a listing and searches properties against Postgres', async () => {
    const app = createApp({
      createListingUseCase: new CreateListingUseCase(new DrizzleListingRepository(testDatabase.db)),
      searchPropertiesUseCase: new SearchPropertiesUseCase(
        new DrizzlePropertySearchRepository(testDatabase.db),
      ),
    });

    const fakeResponse = await request(app).post('/listings').send({
      title: 'Nice House',
      price: 200000,
      propertyId: 'prop123',
    });

    expect(fakeResponse.status).toBe(201);
    expect(fakeResponse.body).toBeDefined();
    expect(fakeResponse.body).toHaveProperty('title');
    expect(fakeResponse.body).toHaveProperty('price');
    expect((fakeResponse.body as { title: string; price: number }).title).toBe('Nice House');
    expect((fakeResponse.body as { title: string; price: number }).price).toBe(200000);

    const searchResponse = await request(app).get('/properties/search').query({ term: 'Athens' });

    expect(searchResponse.status).toBe(200);
    expect(searchResponse.body).toEqual([
      {
        id: 'prop123',
        address: 'Athens Center',
        squareMeters: 80,
      },
    ]);

    const listingRows = await testDatabase.pool.query(
      'select title, price, property_id from listings',
    );

    expect(listingRows.rows).toHaveLength(1);
    expect(listingRows.rows[0]).toMatchObject({
      title: 'Nice House',
      price: 200000,
      property_id: 'prop123',
    });
  }, 60_000);
});
