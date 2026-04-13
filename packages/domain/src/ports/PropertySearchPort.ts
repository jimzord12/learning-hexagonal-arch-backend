import type { Property } from '../entities/Property';

export interface PropertySearchPort {
  search(term: string): Promise<Property[]>;
}
