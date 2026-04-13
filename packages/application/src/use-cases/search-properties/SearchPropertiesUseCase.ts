import { type Property, type PropertySearchPort } from '@repo/domain';

import type { SearchPropertiesCommand } from '../../commands/SearchPropertiesCommand';

export class SearchPropertiesUseCase {
  constructor(private readonly propertySearchPort: PropertySearchPort) {}

  async execute(input: SearchPropertiesCommand): Promise<Property[]> {
    return this.propertySearchPort.search(input.term.trim());
  }
}
