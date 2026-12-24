'use server'

import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { getAdminUser } from '@/lib/admin'
import { db } from '@/lib/db'
import { events } from '@/lib/db/schema'
import {
  createInMemoryEvent,
  deleteInMemoryEvent,
  getInMemoryEvents,
  updateInMemoryEvent,
} from '@/lib/db/memory-store'
import type { NurseryEvent } from '@/lib/events'
import type { ActionResult } from './admin'

const UNAUTHORIZED: ActionResult = { ok: false, error: 'No tienes permisos para esta acción.' }

function field(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

function isValidUrl(url: string) {
  if (!url) return true
  if (url.startsWith('/') && !url.startsWith('//')) return true
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

function parsePrice(raw: string): { ok: true; value: number | null } | { ok: false; error: string } {
  if (!raw) return { ok: true, value: null }
  if (!/^\d+$/.test(raw)) {
    return { ok: false, error: 'El precio debe ser un número entero positivo en colones.' }
  }
  const value = Number(raw)
  if (!Number.isSafeInteger(value) || value > 100_000_000) {
    return { ok: false, error: 'El precio excede el límite permitido.' }
  }
  return { ok: true, value: value === 0 ? null : value }
}

function revalidateEvents() {
  revalidatePath('/')
  revalidatePath('/admin')
}

type EventPayload = Omit<NurseryEvent, 'id' | 'createdAt'>

function parseEvent(formData: FormData): { data: EventPayload } | { error: string } {
  const title = field(formData, 'title')
  const category = field(formData, 'category') || 'Evento'
  const description = field(formData, 'description')
  const startDate = field(formData, 'startDate')
  const startTime = field(formData, 'startTime')
  const duration = field(formData, 'duration')
  const location = field(formData, 'location')
  const locationUrl = field(formData, 'locationUrl')
  const image = field(formData, 'image')
  const priceRaw = field(formData, 'price')
  const capacity = field(formData, 'capacity')
  const ctaLabel = field(formData, 'ctaLabel')
  const isFeatured = formData.get('isFeatured') === 'on' || formData.get('isFeatured') === 'true'
  const isActive = formData.get('isActive') === 'on' || formData.get('isActive') === 'true'
  const sortRaw = field(formData, 'sortOrder')

  if (!title || title.length > 120) {
    return { error: 'Ingresa un título para el evento (máx. 120 caracteres).' }
  }
  if (!description || description.length > 1000) {
    return { error: 'Escribe los detalles del evento (máx. 1000 caracteres).' }
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
    return { error: 'Selecciona una fecha válida (AAAA-MM-DD).' }
  }
  if (!/^\d{2}:\d{2}$/.test(startTime)) {
    return { error: 'Selecciona una hora válida (HH:MM).' }
  }
  if (!duration || duration.length > 60) {
    return { error: 'Indica el tiempo de duración (ej. "3 horas", "2 días").' }
  }
  if (!location || location.length > 200) {
    return { error: 'Ingresa la ubicación del evento.' }
  }
  if (locationUrl && !isValidUrl(locationUrl)) {
    return { error: 'El enlace del mapa debe iniciar con https:// o http://.' }
  }
  if (image && !isValidUrl(image)) {
    return { error: 'La imagen debe ser una URL https o una ruta que empiece con /.' }
  }

  const parsedPrice = parsePrice(priceRaw)
  if (!parsedPrice.ok) return { error: parsedPrice.error }

  let sortOrder = 0
  if (sortRaw) {
    if (!/^\d+$/.test(sortRaw)) return { error: 'El orden debe ser un entero positivo.' }
    sortOrder = Number(sortRaw)
  }

  return {
    data: {
      title,
      category,
      description,
      startDate,
      startTime,
      duration,
      location,
      locationUrl: locationUrl || null,
      image: image || null,
      price: parsedPrice.value,
      capacity: capacity || null,
      ctaLabel: ctaLabel || null,
      isFeatured,
      isActive,
      sortOrder,
    },
  }
}

async function uniqueEventId(title: string) {
  const base = slugify(title) || 'evento'
  let taken = new Set<string>()

  if (process.env.DATABASE_URL) {
    try {
      const rows = await db.select({ id: events.id }).from(events)
      taken = new Set(rows.map((row: any) => row.id))
    } catch {
      taken = new Set(getInMemoryEvents(false).map((e) => e.id))
    }
  } else {
    taken = new Set(getInMemoryEvents(false).map((e) => e.id))
  }

  if (!taken.has(base)) return base
  let suffix = 2
  while (taken.has(`${base}-${suffix}`)) suffix += 1
  return `${base}-${suffix}`
}

export async function createEvent(formData: FormData): Promise<ActionResult> {
  if (!(await getAdminUser())) return UNAUTHORIZED

  const parsed = parseEvent(formData)
  if ('error' in parsed) return { ok: false, error: parsed.error }

  const id = await uniqueEventId(parsed.data.title)
  const record: NurseryEvent = {
    id,
    ...parsed.data,
    createdAt: new Date(),
  }

  if (process.env.DATABASE_URL) {
    try {
      if (record.isFeatured) {
        await db.update(events).set({ isFeatured: false })
      }
      await db.insert(events).values(record)
      revalidateEvents()
      return { ok: true }
    } catch (err) {
      console.warn('[AI Studio] Database createEvent failed, using memory store:', err)
    }
  }

  createInMemoryEvent(record)
  revalidateEvents()
  return { ok: true }
}

export async function updateEvent(formData: FormData): Promise<ActionResult> {
  if (!(await getAdminUser())) return UNAUTHORIZED

  const id = field(formData, 'id')
  if (!id) return { ok: false, error: 'Evento no encontrado.' }

  const parsed = parseEvent(formData)
  if ('error' in parsed) return { ok: false, error: parsed.error }

  if (process.env.DATABASE_URL) {
    try {
      if (parsed.data.isFeatured) {
        await db.update(events).set({ isFeatured: false })
      }
      const updated = await db
        .update(events)
        .set(parsed.data)
        .where(eq(events.id, id))
        .returning({ id: events.id })

      if (updated.length > 0) {
        revalidateEvents()
        return { ok: true }
      }
    } catch (err) {
      console.warn('[AI Studio] Database updateEvent failed, using memory store:', err)
    }
  }

  const ok = updateInMemoryEvent(id, parsed.data)
  if (!ok) return { ok: false, error: 'Evento no encontrado.' }
  revalidateEvents()
  return { ok: true }
}

export async function toggleEventFlag(
  id: string,
  flag: 'isFeatured' | 'isActive',
  value: boolean,
): Promise<ActionResult> {
  if (!(await getAdminUser())) return UNAUTHORIZED

  if (process.env.DATABASE_URL) {
    try {
      if (flag === 'isFeatured' && value) {
        await db.update(events).set({ isFeatured: false })
      }
      await db
        .update(events)
        .set({ [flag]: value })
        .where(eq(events.id, id))
      revalidateEvents()
      return { ok: true }
    } catch (err) {
      console.warn('[AI Studio] Database toggleEventFlag failed, using memory store:', err)
    }
  }

  updateInMemoryEvent(id, { [flag]: value })
  revalidateEvents()
  return { ok: true }
}

export async function deleteEvent(id: string): Promise<ActionResult> {
  if (!(await getAdminUser())) return UNAUTHORIZED

  if (process.env.DATABASE_URL) {
    try {
      await db.delete(events).where(eq(events.id, id))
      revalidateEvents()
      return { ok: true }
    } catch (err) {
      console.warn('[AI Studio] Database deleteEvent failed, using memory store:', err)
    }
  }

  deleteInMemoryEvent(id)
  revalidateEvents()
  return { ok: true }
}
