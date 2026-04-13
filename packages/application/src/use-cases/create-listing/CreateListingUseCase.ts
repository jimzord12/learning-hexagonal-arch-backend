import { randomUUID } from 'node:crypto';

import { Listing, Price, type ListingRepositoryPort } from '@repo/domain';

import type { CreateListingCommand } from '../../commands/CreateListingCommand';

export class CreateListingUseCase {
  constructor(private readonly listingRepository: ListingRepositoryPort) {}

  async execute(input: CreateListingCommand): Promise<Listing> {
    const listing = new Listing(
      randomUUID(),
      input.title.trim(),
      new Price(input.price),
      input.propertyId.trim(),
    );

    await this.listingRepository.create(listing);

    return listing;
  }
}
