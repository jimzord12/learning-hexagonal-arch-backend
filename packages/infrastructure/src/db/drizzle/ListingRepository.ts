import { eq } from 'drizzle-orm';

import { Listing, Price, type ListingRepositoryPort } from '@repo/domain';

import type { AppDatabase } from './client';
import { listings } from './schema';

export class DrizzleListingRepository implements ListingRepositoryPort {
  constructor(private readonly db: AppDatabase) {}

  async create(listing: Listing): Promise<void> {
    await this.db.insert(listings).values({
      id: listing.id,
      title: listing.title,
      price: listing.price.value,
      propertyId: listing.propertyId,
      createdAt: listing.createdAt,
    });
  }

  async findById(id: string): Promise<Listing | null> {
    const row = await this.db.query.listings.findFirst({
      where: eq(listings.id, id),
    });

    if (!row) {
      return null;
    }

    return new Listing(row.id, row.title, new Price(row.price), row.propertyId, row.createdAt);
  }
}
