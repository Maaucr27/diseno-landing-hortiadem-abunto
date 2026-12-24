import { cache } from 'react'
import { asc, desc, eq } from 'drizzle-orm'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import { events, favorites, plants, siteSettings } from '@/lib/db/schema'
import type { LightLevel, Product, WaterLevel } from '@/lib/products'
import type { NurseryEvent } from '@/lib/events'
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '@/lib/site-settings'
import {
  getInMemoryAdminPlants,
  getInMemoryEvents,
  getInMemoryFavorites,
  getInMemoryProducts,
  getInMemorySiteSettings,
} from '@/lib/db/memory-store'

export const getProducts = cache(async (): Promise<Product[]> => {
  if (process.env.DATABASE_URL) {
    try {
      const rows = await db.select().from(plants).orderBy(asc(plants.sortOrder))
      if (rows && rows.length > 0) {
        return rows.map((row: any) => ({
          id: row.id,
          name: row.name,
          scientificName: row.scientificName,
          category: row.category,
          description: row.description,
          image: row.image,
          imageAlt: row.imageAlt,
          water: row.water as WaterLevel,
          light: row.light as LightLevel,
          price: row.price,
          action: row.action === 'inquire' ? 'inquire' : 'add',
        }))
      }
    } catch (err) {
      console.warn('[AI Studio] Database getProducts error, falling back to memory store:', err)
    }
  }
  return getInMemoryProducts()
})

export async function getAdminPlants() {
  if (process.env.DATABASE_URL) {
    try {
      const rows = await db.select().from(plants).orderBy(asc(plants.sortOrder), asc(plants.name))
      if (rows && rows.length > 0) return rows
    } catch (err) {
      console.warn('[AI Studio] Database getAdminPlants error, falling back to memory store:', err)
    }
  }
  return getInMemoryAdminPlants()
}

export async function getFavoritePlantIds(): Promise<string[]> {
  try {
    const { userId } = await auth()
    if (!userId) return []

    if (process.env.DATABASE_URL) {
      try {
        const rows = await db
          .select({ plantId: favorites.plantId })
          .from(favorites)
          .where(eq(favorites.userId, userId))
        return rows.map((row: any) => row.plantId)
      } catch (err) {
        console.warn('[AI Studio] Database getFavoritePlantIds error:', err)
      }
    }
    return getInMemoryFavorites(userId)
  } catch (err) {
    console.warn('[AI Studio] Clerk auth error in getFavoritePlantIds:', err)
    return []
  }
}

function mapEventRow(row: any): NurseryEvent {
  return {
    id: row.id,
    title: row.title,
    category: row.category ?? 'Evento',
    description: row.description,
    startDate: row.startDate,
    startTime: row.startTime,
    duration: row.duration,
    location: row.location,
    locationUrl: row.locationUrl ?? null,
    image: row.image ?? null,
    price: typeof row.price === 'number' ? row.price : null,
    capacity: row.capacity ?? null,
    ctaLabel: row.ctaLabel ?? null,
    isFeatured: Boolean(row.isFeatured),
    isActive: row.isActive !== false,
    sortOrder: typeof row.sortOrder === 'number' ? row.sortOrder : 0,
    createdAt: row.createdAt ? new Date(row.createdAt) : new Date(),
  }
}

export const getPublicEvents = cache(async (): Promise<NurseryEvent[]> => {
  if (process.env.DATABASE_URL) {
    try {
      const rows = await db
        .select()
        .from(events)
        .where(eq(events.isActive, true))
        .orderBy(desc(events.isFeatured), asc(events.startDate), asc(events.startTime))
      if (rows) return rows.map(mapEventRow)
    } catch (err) {
      console.warn('[AI Studio] Database getPublicEvents error, falling back to memory store:', err)
    }
  }
  return getInMemoryEvents(true)
})

export async function getAdminEvents(): Promise<NurseryEvent[]> {
  if (process.env.DATABASE_URL) {
    try {
      const rows = await db
        .select()
        .from(events)
        .orderBy(desc(events.isFeatured), asc(events.startDate), asc(events.startTime))
      if (rows) return rows.map(mapEventRow)
    } catch (err) {
      console.warn('[AI Studio] Database getAdminEvents error, falling back to memory store:', err)
    }
  }
  return getInMemoryEvents(false)
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (process.env.DATABASE_URL) {
    try {
      const [row] = await db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.id, 'default'))
        .limit(1)
      if (row) {
        return {
          logoUrl: row.logoUrl ?? null,
          logoAlt: row.logoAlt ?? DEFAULT_SITE_SETTINGS.logoAlt,
          brandName: row.brandName ?? DEFAULT_SITE_SETTINGS.brandName,
          brandHighlight: row.brandHighlight ?? DEFAULT_SITE_SETTINGS.brandHighlight,
          showBrandText: row.showBrandText !== false,
        }
      }
    } catch (err) {
      console.warn('[AI Studio] Database getSiteSettings error, falling back to memory store:', err)
    }
  }
  return getInMemorySiteSettings()
})
