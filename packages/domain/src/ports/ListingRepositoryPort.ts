import type { Listing } from '../entities/Listing';

export interface ListingRepositoryPort {
  create(listing: Listing): Promise<void>;
  findById(id: string): Promise<Listing | null>;
}
