import { DomainError } from '@repo/shared';

export class Address {
  public readonly value: string;

  constructor(value: string) {
    const normalized = value.trim();

    if (normalized.length < 3) {
      throw new DomainError('Invalid address');
    }

    this.value = normalized;
  }
}
