export interface TestCreateListingCommand {
  title: string;
  price: number;
  propertyId: string;
}

export function buildCreateListingCommand(
  overrides: Partial<TestCreateListingCommand> = {},
): TestCreateListingCommand {
  return {
    title: 'Nice House',
    price: 200000,
    propertyId: 'prop123',
    ...overrides,
  };
}
