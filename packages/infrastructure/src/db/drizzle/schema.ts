import { integer, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core';

export const listings = pgTable('listings', {
  id: varchar('id', { length: 255 }).primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  price: integer('price').notNull(),
  propertyId: varchar('property_id', { length: 255 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const properties = pgTable('properties', {
  id: varchar('id', { length: 255 }).primaryKey(),
  address: varchar('address', { length: 255 }).notNull(),
  squareMeters: integer('square_meters').notNull(),
});

export const schema = {
  listings,
  properties,
};
