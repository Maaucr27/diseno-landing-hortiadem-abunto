export type NurseryEvent = {
  id: string
  title: string
  category: string
  description: string
  startDate: string // YYYY-MM-DD (hora de Costa Rica)
  startTime: string // HH:MM (24h, hora de Costa Rica)
  duration: string // ej. "3 horas", "2 días", "90 min"
  location: string
  locationUrl: string | null
  image: string | null
  price: number | null // en colones (CRC); null o 0 = gratuito
  capacity: string | null
  ctaLabel: string | null
  isFeatured: boolean
  isActive: boolean
  sortOrder: number
  createdAt: Date
}

export type EventStatus = 'upcoming' | 'live' | 'ended'

export const EVENT_CATEGORY_OPTIONS = [
  'Exposición',
  'Taller',
  'Feria Botánica',
  'Venta Especial',
  'Puertas Abiertas',
  'Otro',
] as const

// Costa Rica mantiene UTC-6 todo el año (sin horario de verano)
const COSTA_RICA_OFFSET = '-06:00'

export function parseEventStartMs(event: Pick<NurseryEvent, 'startDate' | 'startTime'>): number {
  const datePart = /^\d{4}-\d{2}-\d{2}$/.test(event.startDate) ? event.startDate : '2027-01-01'
  const timePart = /^\d{2}:\d{2}$/.test(event.startTime) ? event.startTime : '09:00'
  const ms = Date.parse(`${datePart}T${timePart}:00${COSTA_RICA_OFFSET}`)
  return Number.isNaN(ms) ? Date.now() : ms
}

/**
 * Interpreta duraciones escritas en lenguaje natural en español o inglés
 * ("3 horas", "1 hora y 30 min", "90 minutos", "2 días", "4 h").
 * Si no logra interpretar, usa 2 horas por defecto.
 */
export function parseDurationMs(duration: string): number {
  const text = duration.toLowerCase()
  let totalMinutes = 0
  let matched = false

  const daysMatch = text.match(/(\d+(?:[.,]\d+)?)\s*(?:d[ií]as?|d)\b/)
  if (daysMatch) {
    totalMinutes += parseFloat(daysMatch[1].replace(',', '.')) * 24 * 60
    matched = true
  }

  const hoursMatch = text.match(/(\d+(?:[.,]\d+)?)\s*(?:horas?|hrs?|h)\b/)
  if (hoursMatch) {
    totalMinutes += parseFloat(hoursMatch[1].replace(',', '.')) * 60
    matched = true
  }

  const minutesMatch = text.match(/(\d+(?:[.,]\d+)?)\s*(?:minutos?|mins?|min|m)\b/)
  if (minutesMatch) {
    totalMinutes += parseFloat(minutesMatch[1].replace(',', '.'))
    matched = true
  }

  if (!matched || totalMinutes <= 0) {
    return 2 * 60 * 60 * 1000 // 2 horas por defecto
  }

  return Math.round(totalMinutes * 60 * 1000)
}

export function getEventStatus(
  event: Pick<NurseryEvent, 'startDate' | 'startTime' | 'duration'>,
  nowMs: number,
): EventStatus {
  const startMs = parseEventStartMs(event)
  const endMs = startMs + parseDurationMs(event.duration)
  if (nowMs < startMs) return 'upcoming'
  if (nowMs <= endMs) return 'live'
  return 'ended'
}

export function getCountdownParts(targetMs: number, nowMs: number) {
  const diff = Math.max(0, targetMs - nowMs)
  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return { days, hours, minutes, seconds, totalMs: diff }
}

const MONTH_NAMES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

const WEEKDAY_NAMES = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
]

/**
 * Formatea fecha sin depender de locales variables entre servidor y navegador.
 */
export function formatEventDateCR(startDate: string): string {
  const match = startDate.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return startDate
  const year = Number(match[1])
  const monthIdx = Number(match[2]) - 1
  const day = Number(match[3])
  const utcDate = new Date(Date.UTC(year, monthIdx, day, 12, 0, 0))
  const weekday = WEEKDAY_NAMES[utcDate.getUTCDay()] ?? ''
  const month = MONTH_NAMES[monthIdx] ?? ''
  const capitalized = weekday.charAt(0).toUpperCase() + weekday.slice(1)
  return `${capitalized} ${day} de ${month} de ${year}`
}

export function formatEventTimeCR(startTime: string): string {
  const match = startTime.match(/^(\d{2}):(\d{2})$/)
  if (!match) return startTime
  const rawHour = Number(match[1])
  const minute = match[2]
  const period = rawHour >= 12 ? 'p. m.' : 'a. m.'
  const hour12 = rawHour % 12 === 0 ? 12 : rawHour % 12
  return `${hour12}:${minute} ${period}`
}

export function buildEventWhatsAppUrl(event: Pick<NurseryEvent, 'title' | 'startDate' | 'startTime'>) {
  const phone = '50689413752'
  const message = encodeURIComponent(
    `Hola, me gustaría información o reservar mi espacio para el evento "${event.title}" (${formatEventDateCR(event.startDate)} · ${formatEventTimeCR(event.startTime)}).`,
  )
  return `https://wa.me/${phone}?text=${message}`
}
