import { Address, Property } from '@repo/domain';

export function buildProperty(
  overrides: Partial<{ id: string; address: string; squareMeters: number }> = {},
): Property {
  return new Property(
    overrides.id ?? 'property-1',
    new Address(overrides.address ?? 'Athens Center'),
    overrides.squareMeters ?? 80,
  );
}
