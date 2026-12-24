'use server'

import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { getAdminUser } from '@/lib/admin'
import { db } from '@/lib/db'
import { siteSettings } from '@/lib/db/schema'
import { updateInMemorySiteSettings } from '@/lib/db/memory-store'
import type { SiteSettings } from '@/lib/site-settings'
import type { ActionResult } from './admin'

const UNAUTHORIZED: ActionResult = { ok: false, error: 'No tienes permisos para esta acción.' }

function field(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

const ALLOWED_DATA_URL_PREFIXES = [
  'data:image/png;base64,',
  'data:image/jpeg;base64,',
  'data:image/jpg;base64,',
  'data:image/webp;base64,',
  'data:image/svg+xml;base64,',
]

function isValidLogoUrl(url: string): { ok: true } | { ok: false; error: string } {
  if (!url) return { ok: true }
  if (url.startsWith('/') && !url.startsWith('//')) return { ok: true }
  if (ALLOWED_DATA_URL_PREFIXES.some((prefix) => url.startsWith(prefix))) {
    // Limitar tamaño (~700 KB en base64) para mantener buen rendimiento y evitar límites de payload
    if (url.length > 950_000) {
      return {
        ok: false,
        error: 'El logo es demasiado pesado. Sube una imagen menor a 650 KB o usa una URL.',
      }
    }
    return { ok: true }
  }
  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return { ok: true }
  } catch {
    // fall through
  }
  return {
    ok: false,
    error: 'El logo debe ser una imagen subida válida, una URL https:// o una ruta que inicie con /.',
  }
}

export async function updateSiteSettings(formData: FormData): Promise<ActionResult> {
  if (!(await getAdminUser())) return UNAUTHORIZED

  const logoUrl = field(formData, 'logoUrl')
  const logoAlt = field(formData, 'logoAlt') || 'Logo de Hortiadem Abunto'
  const brandName = field(formData, 'brandName') || 'Hortiadem'
  const brandHighlight = field(formData, 'brandHighlight')
  const showBrandText = formData.get('showBrandText') === 'on' || formData.get('showBrandText') === 'true'

  if (brandName.length > 50) {
    return { ok: false, error: 'El nombre principal no debe superar 50 caracteres.' }
  }
  if (brandHighlight.length > 50) {
    return { ok: false, error: 'El texto destacado no debe superar 50 caracteres.' }
  }
  if (logoAlt.length > 120) {
    return { ok: false, error: 'El texto alternativo no debe superar 120 caracteres.' }
  }

  const logoCheck = isValidLogoUrl(logoUrl)
  if (!logoCheck.ok) return { ok: false, error: logoCheck.error }

  const nextSettings: SiteSettings = {
    logoUrl: logoUrl || null,
    logoAlt,
    brandName,
    brandHighlight,
    showBrandText,
  }

  if (process.env.DATABASE_URL) {
    try {
      const existing = await db
        .select({ id: siteSettings.id })
        .from(siteSettings)
        .where(eq(siteSettings.id, 'default'))
        .limit(1)

      if (existing.length > 0) {
        await db
          .update(siteSettings)
          .set({ ...nextSettings, updatedAt: new Date() })
          .where(eq(siteSettings.id, 'default'))
      } else {
        await db.insert(siteSettings).values({
          id: 'default',
          ...nextSettings,
          updatedAt: new Date(),
        })
      }

      revalidatePath('/', 'layout')
      revalidatePath('/admin')
      return { ok: true }
    } catch (err) {
      console.warn('[AI Studio] Database updateSiteSettings failed, using memory store:', err)
    }
  }

  updateInMemorySiteSettings(nextSettings)
  revalidatePath('/', 'layout')
  revalidatePath('/admin')
  return { ok: true }
}
