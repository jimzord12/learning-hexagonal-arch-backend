import { describe, expect, it } from 'vitest';

import { type Property, type PropertySearchPort } from '@repo/domain';
import { buildProperty } from '@repo/testing';

import { SearchPropertiesUseCase } from './SearchPropertiesUseCase';

class FakePropertySearchPort implements PropertySearchPort {
  search(term: string): Promise<Property[]> {
    void term;

    return Promise.resolve([buildProperty()]);
  }
}

describe('SearchPropertiesUseCase', () => {
  it('returns search results', async () => {
    const useCase = new SearchPropertiesUseCase(new FakePropertySearchPort());

    const results = await useCase.execute({ term: 'Athens' });
    const firstResult = results[0];

    expect(results).toHaveLength(1);
    expect(firstResult).toBeDefined();
    expect(firstResult?.address.value).toBe('Athens Center');
  });
});
