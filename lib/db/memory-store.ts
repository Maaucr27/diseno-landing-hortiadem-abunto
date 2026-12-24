import type { LightLevel, Product, WaterLevel } from '@/lib/products'
import type { NurseryEvent } from '@/lib/events'
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '@/lib/site-settings'

export type DbPlant = {
  id: string
  name: string
  scientificName: string
  category: string
  description: string
  image: string
  imageAlt: string
  water: string
  light: string
  price: number | null
  stock: number
  action: 'add' | 'inquire'
  sortOrder: number
  details?: string | null
  createdAt: Date
}

const DEFAULT_PLANTS: DbPlant[] = [
  {
    id: 'rosa-del-desierto-red-velvet',
    name: "Rosa del Desierto 'Red Velvet'",
    scientificName: 'Adenium obesum',
    category: 'Rosa del Desierto',
    description:
      'Caudex grueso y flores aterciopeladas de un rojo intenso. Ejemplar de colección cultivado a pleno sol.',
    image: '/images/rosa-del-desierto.png',
    imageAlt: "Rosa del desierto 'Red Velvet' en floración",
    water: 'Riego escaso',
    light: 'Sol directo',
    price: 24000,
    stock: 12,
    action: 'add',
    sortOrder: 1,
    createdAt: new Date('2026-01-01'),
  },
  {
    id: 'astrophytum-asterias',
    name: 'Astrophytum Asterias',
    scientificName: 'Astrophytum asterias',
    category: 'Cacto',
    description:
      'Cacto estrella sin espinas con punteado blanco característico. Pieza botánica de crecimiento lento.',
    image: '/images/astrophytum.png',
    imageAlt: 'Astrophytum asterias en maceta circular',
    water: 'Riego escaso',
    light: 'Sol directo',
    price: 17500,
    stock: 8,
    action: 'add',
    sortOrder: 2,
    createdAt: new Date('2026-01-02'),
  },
  {
    id: 'echeveria-laui',
    name: 'Echeveria Laui',
    scientificName: 'Echeveria laui',
    category: 'Suculenta',
    description:
      'Roseta compacta recubierta de pruina blanca azulada. Una de las suculentas más codiciadas.',
    image: '/images/echeveria.png',
    imageAlt: 'Echeveria laui con hojas carnosas azul pálido',
    water: 'Riego moderado',
    light: 'Luz brillante',
    price: 14000,
    stock: 15,
    action: 'add',
    sortOrder: 3,
    createdAt: new Date('2026-01-03'),
  },
  {
    id: 'orquidea-phalaenopsis-silvestre',
    name: 'Orquídea Phalaenopsis Silvestre',
    scientificName: 'Phalaenopsis aphrodite',
    category: 'Orquídea',
    description:
      'Flores elegantes de larga duración sobre vara floral arqueada. Ideal para interiores luminosos.',
    image: '/images/orquidea.png',
    imageAlt: 'Orquídea en floración con flores blancas y centro dorado',
    water: 'Riego semanal',
    light: 'Luz filtrada',
    price: null,
    stock: 5,
    action: 'inquire',
    sortOrder: 4,
    createdAt: new Date('2026-01-04'),
  },
]

const DEFAULT_EVENTS: NurseryEvent[] = [
  {
    id: 'expo-floracion-verano-2027',
    title: 'Expo Floración de Verano: Rosas del Desierto',
    category: 'Exposición',
    description:
      'Recorre nuestra colección especial de verano en pleno esplendor. Habrá ejemplares adultos únicos en venta, demostración de poda y formación de caudex, y asesoría personalizada para el cuidado de tus plantas.',
    startDate: '2027-01-16',
    startTime: '09:00',
    duration: '6 horas',
    location: 'Vivero Hortiadem Abunto, Cebror de Salitre, Buenos Aires, Puntarenas',
    locationUrl: 'https://maps.google.com/?q=Buenos+Aires+Puntarenas+Costa+Rica',
    image: '/images/hero.png',
    price: null,
    capacity: 'Abierto al público',
    ctaLabel: 'Confirmar asistencia',
    isFeatured: true,
    isActive: true,
    sortOrder: 1,
    createdAt: new Date('2026-12-01'),
  },
  {
    id: 'taller-sustratos-cactos-suculentas',
    title: 'Taller Práctico de Sustratos y Trasplante',
    category: 'Taller',
    description:
      'Aprende a preparar mezclas minerales con drenaje óptimo para cactos, suculentas y adenium. Incluye una maceta de barro, sustrato preparado y un ejemplar joven para llevar a casa.',
    startDate: '2027-02-06',
    startTime: '14:00',
    duration: '2 horas y 30 min',
    location: 'Invernadero principal, Cebror de Salitre, Buenos Aires',
    locationUrl: null,
    image: '/images/red-velvet-caudex.png',
    price: 12000,
    capacity: '15 cupos disponibles',
    ctaLabel: 'Reservar cupo',
    isFeatured: false,
    isActive: true,
    sortOrder: 2,
    createdAt: new Date('2026-12-02'),
  },
]

// Global in-memory storage to survive hot reloads in development
const globalStore = globalThis as unknown as {
  __plantsStore?: DbPlant[]
  __favoritesStore?: Set<string> // `${userId}:${plantId}`
  __eventsStore?: NurseryEvent[]
  __siteSettingsStore?: SiteSettings
}

if (!globalStore.__plantsStore) {
  globalStore.__plantsStore = [...DEFAULT_PLANTS]
}
if (!globalStore.__favoritesStore) {
  globalStore.__favoritesStore = new Set<string>()
}
if (!globalStore.__eventsStore) {
  globalStore.__eventsStore = [...DEFAULT_EVENTS]
}
if (!globalStore.__siteSettingsStore) {
  globalStore.__siteSettingsStore = { ...DEFAULT_SITE_SETTINGS }
}

export function getInMemoryProducts(): Product[] {
  const plants = [...(globalStore.__plantsStore || DEFAULT_PLANTS)]
  plants.sort((a, b) => a.sortOrder - b.sortOrder)
  return plants.map((row) => ({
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

export function getInMemoryAdminPlants(): DbPlant[] {
  const plants = [...(globalStore.__plantsStore || DEFAULT_PLANTS)]
  return plants.sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder
    return a.name.localeCompare(b.name)
  })
}

export function getInMemoryFavorites(userId: string): string[] {
  const userFavorites: string[] = []
  const prefix = `${userId}:`
  for (const item of globalStore.__favoritesStore || []) {
    if (item.startsWith(prefix)) {
      userFavorites.push(item.slice(prefix.length))
    }
  }
  return userFavorites
}

export function toggleInMemoryFavorite(userId: string, plantId: string): boolean {
  const key = `${userId}:${plantId}`
  if (!globalStore.__favoritesStore) {
    globalStore.__favoritesStore = new Set()
  }
  if (globalStore.__favoritesStore.has(key)) {
    globalStore.__favoritesStore.delete(key)
    return false
  } else {
    globalStore.__favoritesStore.add(key)
    return true
  }
}

export function createInMemoryPlant(plant: DbPlant): void {
  if (!globalStore.__plantsStore) globalStore.__plantsStore = [...DEFAULT_PLANTS]
  globalStore.__plantsStore.push(plant)
}

export function updateInMemoryPlant(id: string, updates: Partial<DbPlant>): boolean {
  if (!globalStore.__plantsStore) globalStore.__plantsStore = [...DEFAULT_PLANTS]
  const idx = globalStore.__plantsStore.findIndex((p) => p.id === id)
  if (idx === -1) return false
  globalStore.__plantsStore[idx] = { ...globalStore.__plantsStore[idx], ...updates }
  return true
}

export function deleteInMemoryPlant(id: string): boolean {
  if (!globalStore.__plantsStore) globalStore.__plantsStore = [...DEFAULT_PLANTS]
  const initialLength = globalStore.__plantsStore.length
  globalStore.__plantsStore = globalStore.__plantsStore.filter((p) => p.id !== id)
  return globalStore.__plantsStore.length < initialLength
}

export function getInMemoryPlantById(id: string): DbPlant | undefined {
  const plants = globalStore.__plantsStore || DEFAULT_PLANTS
  return plants.find((p) => p.id === id)
}

// ==========================================
// Eventos (in-memory fallback)
// ==========================================
function sortEvents(list: NurseryEvent[]): NurseryEvent[] {
  return [...list].sort((a, b) => {
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1
    if (a.startDate !== b.startDate) return a.startDate.localeCompare(b.startDate)
    if (a.startTime !== b.startTime) return a.startTime.localeCompare(b.startTime)
    return a.sortOrder - b.sortOrder
  })
}

export function getInMemoryEvents(activeOnly = false): NurseryEvent[] {
  const events = globalStore.__eventsStore || DEFAULT_EVENTS
  const filtered = activeOnly ? events.filter((e) => e.isActive) : events
  return sortEvents(filtered)
}

export function createInMemoryEvent(event: NurseryEvent): void {
  if (!globalStore.__eventsStore) globalStore.__eventsStore = [...DEFAULT_EVENTS]
  if (event.isFeatured) {
    globalStore.__eventsStore = globalStore.__eventsStore.map((e) => ({ ...e, isFeatured: false }))
  }
  globalStore.__eventsStore.push(event)
}

export function updateInMemoryEvent(id: string, updates: Partial<NurseryEvent>): boolean {
  if (!globalStore.__eventsStore) globalStore.__eventsStore = [...DEFAULT_EVENTS]
  const idx = globalStore.__eventsStore.findIndex((e) => e.id === id)
  if (idx === -1) return false
  if (updates.isFeatured) {
    globalStore.__eventsStore = globalStore.__eventsStore.map((e) => ({ ...e, isFeatured: false }))
  }
  globalStore.__eventsStore[idx] = { ...globalStore.__eventsStore[idx], ...updates }
  return true
}

export function deleteInMemoryEvent(id: string): boolean {
  if (!globalStore.__eventsStore) globalStore.__eventsStore = [...DEFAULT_EVENTS]
  const initialLength = globalStore.__eventsStore.length
  globalStore.__eventsStore = globalStore.__eventsStore.filter((e) => e.id !== id)
  return globalStore.__eventsStore.length < initialLength
}

// ==========================================
// Configuración de marca y logo
// ==========================================
export function getInMemorySiteSettings(): SiteSettings {
  return { ...(globalStore.__siteSettingsStore || DEFAULT_SITE_SETTINGS) }
}

export function updateInMemorySiteSettings(updates: Partial<SiteSettings>): SiteSettings {
  const next = {
    ...(globalStore.__siteSettingsStore || DEFAULT_SITE_SETTINGS),
    ...updates,
  }
  globalStore.__siteSettingsStore = next
  return next
}
