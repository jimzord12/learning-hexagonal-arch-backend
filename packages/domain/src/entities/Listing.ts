import { DomainError } from '@repo/shared';

import type { Price } from '../value-objects/Price';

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
