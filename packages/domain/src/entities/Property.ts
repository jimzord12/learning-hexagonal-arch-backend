import { DomainError } from '@repo/shared';

import type { Address } from '../value-objects/Address';

export class Property {
  constructor(
    public readonly id: string,
    public readonly address: Address,
    public readonly squareMeters: number,
  ) {
    if (squareMeters <= 0) {
      throw new DomainError('Square meters must be greater than zero');
    }
  }
}
