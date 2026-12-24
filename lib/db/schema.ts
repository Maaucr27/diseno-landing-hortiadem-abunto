import { boolean, integer, pgTable, primaryKey, text, timestamp } from 'drizzle-orm/pg-core'

export const plants = pgTable('plants', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  scientificName: text('scientific_name').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  image: text('image').notNull(),
  imageAlt: text('image_alt').notNull(),
  water: text('water').notNull(),
  light: text('light').notNull(),
  price: integer('price'),
  stock: integer('stock').notNull().default(0),
  action: text('action').notNull().default('add'),
  sortOrder: integer('sort_order').notNull().default(0),
  details: text('details'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const favorites = pgTable(
  'favorites',
  {
    userId: text('user_id').notNull(),
    plantId: text('plant_id').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.plantId] })],
)

export const events = pgTable('events', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull().default('Evento'),
  description: text('description').notNull(),
  startDate: text('start_date').notNull(),
  startTime: text('start_time').notNull(),
  duration: text('duration').notNull(),
  location: text('location').notNull(),
  locationUrl: text('location_url'),
  image: text('image'),
  price: integer('price'),
  capacity: text('capacity'),
  ctaLabel: text('cta_label'),
  isFeatured: boolean('is_featured').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const siteSettings = pgTable('site_settings', {
  id: text('id').primaryKey(),
  logoUrl: text('logo_url'),
  logoAlt: text('logo_alt').notNull().default('Logo de Hortiadem Abunto'),
  brandName: text('brand_name').notNull().default('Hortiadem'),
  brandHighlight: text('brand_highlight').notNull().default('Abunto'),
  showBrandText: boolean('show_brand_text').notNull().default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
