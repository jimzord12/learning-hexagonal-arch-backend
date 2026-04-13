import { describe, expect, it } from 'vitest';

import { type Listing, type ListingRepositoryPort } from '@repo/domain';
import { buildCreateListingCommand } from '@repo/testing';

import { CreateListingUseCase } from './CreateListingUseCase';

class FakeListingRepository implements ListingRepositoryPort {
  public readonly items: Listing[] = [];

  create(listing: Listing): Promise<void> {
    this.items.push(listing);

    return Promise.resolve();
  }

  findById(id: string): Promise<Listing | null> {
    void id;

    return Promise.resolve(null);
  }
}

describe('CreateListingUseCase', () => {
  it('creates a listing', async () => {
    const repository = new FakeListingRepository();
    const useCase = new CreateListingUseCase(repository);

    const result = await useCase.execute(buildCreateListingCommand());

    expect(repository.items).toHaveLength(1);
    expect(result.title).toBe('Nice House');
    expect(result.price.value).toBe(200000);
  });
});
