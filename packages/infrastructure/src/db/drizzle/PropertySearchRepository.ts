import { ilike } from 'drizzle-orm';

import { Address, Property, type PropertySearchPort } from '@repo/domain';

import type { AppDatabase } from './client';
import { properties } from './schema';

export class DrizzlePropertySearchRepository implements PropertySearchPort {
  constructor(private readonly db: AppDatabase) {}

  async search(term: string): Promise<Property[]> {
    const rows = await this.db
      .select()
      .from(properties)
      .where(ilike(properties.address, `%${term}%`));

    return rows.map((row) => new Property(row.id, new Address(row.address), row.squareMeters));
  }
}
