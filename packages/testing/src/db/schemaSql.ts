export const createPropertiesTableSql = `
  create table if not exists properties (
    id varchar(255) primary key,
    address varchar(255) not null,
    square_meters integer not null
  );
`;

export const createListingsTableSql = `
  create table if not exists listings (
    id varchar(255) primary key,
    title varchar(255) not null,
    price integer not null,
    property_id varchar(255) not null,
    created_at timestamptz not null default now()
  );
`;

export const bootstrapSchemaSql = [createPropertiesTableSql, createListingsTableSql];
