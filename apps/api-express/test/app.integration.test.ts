import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { CreateListingUseCase, SearchPropertiesUseCase } from '@repo/application';
import {
  type Listing,
  type ListingRepositoryPort,
  type Property,
  type PropertySearchPort,
} from '@repo/domain';
import { buildProperty } from '@repo/testing';

import { createApp } from '../src/app';

describe('Express API integration', () => {
  class InMemoryListingRepository implements ListingRepositoryPort {
    public readonly items: Listing[] = [];

    create(listing: Listing): Promise<void> {
      this.items.push(listing);

      return Promise.resolve();
    }

    findById(id: string): Promise<Listing | null> {
      return Promise.resolve(this.items.find((item) => item.id === id) ?? null);
    }
  }

  class InMemoryPropertySearchPort implements PropertySearchPort {
    search(term: string): Promise<Property[]> {
      void term;

      return Promise.resolve([buildProperty({ id: 'prop123' })]);
    }
  }

  it('creates a listing and searches properties', async () => {
    const listingRepository = new InMemoryListingRepository();
    const app = createApp({
      createListingUseCase: new CreateListingUseCase(listingRepository),
      searchPropertiesUseCase: new SearchPropertiesUseCase(new InMemoryPropertySearchPort()),
    });

    const createResponse = await request(app).post('/listings').send({
      title: 'Nice House',
      price: 200000,
      propertyId: 'prop123',
    });

    expect(createResponse.status).toBe(201);
    expect(createResponse.body.title).toBe('Nice House');

    const searchResponse = await request(app).get('/properties/search').query({ term: 'Athens' });

    expect(searchResponse.status).toBe(200);
    expect(searchResponse.body).toEqual([
      {
        id: 'prop123',
        address: 'Athens Center',
        squareMeters: 80,
      },
    ]);
    expect(listingRepository.items).toHaveLength(1);
    expect(listingRepository.items[0]?.title).toBe('Nice House');
  });
});
