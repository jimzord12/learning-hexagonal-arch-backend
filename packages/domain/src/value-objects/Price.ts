import { DomainError } from '@repo/shared';

export class Price {
  constructor(public readonly value: number) {
    if (!Number.isFinite(value) || value <= 0) {
      throw new DomainError('Invalid price');
    }
  }
}
