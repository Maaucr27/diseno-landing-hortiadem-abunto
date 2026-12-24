'use client'

import { useState, useTransition, type FormEvent, type ReactElement, type ReactNode } from 'react'
import { Calendar, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { createEvent, updateEvent } from '@/app/actions/events'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { EVENT_CATEGORY_OPTIONS, type NurseryEvent } from '@/lib/events'
import {
  adminGhostButton,
  adminInput,
  adminPrimaryButton,
  adminSelectContent,
  adminSelectTrigger,
  adminTextarea,
} from './styles'

const QUICK_IMAGES = [
  { label: 'Invernadero', url: '/images/hero.png' },
  { label: 'Rosa del Desierto', url: '/images/rosa-del-desierto.png' },
  { label: 'Caudex', url: '/images/red-velvet-caudex.png' },
  { label: 'Orquídea', url: '/images/orquidea.png' },
]

function FormField({
  id,
  label,
  hint,
  className,
  children,
}: {
  id: string
  label: string
  hint?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ''}`}>
      <Label htmlFor={id} className="text-emerald-50">
        {label}
      </Label>
      {children}
      {hint ? <p className="text-xs text-emerald-100/60">{hint}</p> : null}
    </div>
  )
}

export function EventFormDialog({
  event,
  trigger,
}: {
  event?: NurseryEvent
  trigger: ReactElement
}) {
  const [open, setOpen] = useState(false)
  const [imageUrl, setImageUrl] = useState(event?.image ?? '')
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const isEdit = Boolean(event)

  const categories =
    event && !(EVENT_CATEGORY_OPTIONS as readonly string[]).includes(event.category)
      ? [event.category, ...EVENT_CATEGORY_OPTIONS]
      : [...EVENT_CATEGORY_OPTIONS]

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) {
      setImageUrl(event?.image ?? '')
      setError(null)
    } else {
      setError(null)
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    formData.set('image', imageUrl.trim())

    startTransition(async () => {
      const result = await (isEdit ? updateEvent(formData) : createEvent(formData))
      if (!result.ok) {
        setError(result.error)
        return
      }
      toast.success(isEdit ? 'Evento actualizado' : 'Evento creado y publicado')
      handleOpenChange(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={trigger} />
      <DialogContent className="glass-green-strong max-h-[92dvh] gap-5 overflow-y-auto rounded-3xl border-white/20 p-5 text-emerald-50 sm:max-w-2xl sm:p-7">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
              <Calendar className="size-4" aria-hidden="true" />
            </span>
            <DialogTitle className="font-serif text-2xl font-medium text-emerald-50">
              {isEdit && event ? `Editar evento` : 'Nuevo evento'}
            </DialogTitle>
          </div>
          <DialogDescription className="text-emerald-100/70">
            Configura los detalles, fecha, hora (Costa Rica), duración y ubicación. La cuenta
            regresiva se actualiza automáticamente en la página principal.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          {event ? <input type="hidden" name="id" value={event.id} /> : null}

          <FormField id="event-title" label="Título del evento" className="sm:col-span-2">
            <Input
              id="event-title"
              name="title"
              required
              maxLength={120}
              defaultValue={event?.title}
              placeholder="Ej. Expo Floración de Verano"
              className={adminInput}
            />
          </FormField>

          <FormField id="event-category" label="Tipo / Categoría">
            <Select name="category" defaultValue={event?.category ?? 'Exposición'}>
              <SelectTrigger id="event-category" className={adminSelectTrigger}>
                <SelectValue placeholder="Selecciona" />
              </SelectTrigger>
              <SelectContent className={adminSelectContent}>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            id="event-price"
            label="Precio de entrada (₡ CRC)"
            hint="Vacío o 0 = Entrada gratuita"
          >
            <Input
              id="event-price"
              name="price"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              defaultValue={event?.price ?? ''}
              placeholder="Ej. 12000"
              className={adminInput}
            />
          </FormField>

          <FormField id="event-date" label="Fecha (Costa Rica)">
            <Input
              id="event-date"
              name="startDate"
              type="date"
              required
              defaultValue={event?.startDate ?? '2027-01-16'}
              className={`${adminInput} [color-scheme:dark]`}
            />
          </FormField>

          <FormField id="event-time" label="Hora de inicio (24h, hora CR)">
            <Input
              id="event-time"
              name="startTime"
              type="time"
              required
              defaultValue={event?.startTime ?? '09:00'}
              className={`${adminInput} [color-scheme:dark]`}
            />
          </FormField>

          <FormField
            id="event-duration"
            label="Tiempo de duración"
            hint='Ej. "3 horas", "2 días", "90 min"'
          >
            <Input
              id="event-duration"
              name="duration"
              required
              maxLength={60}
              defaultValue={event?.duration ?? '3 horas'}
              placeholder="3 horas"
              className={adminInput}
            />
          </FormField>

          <FormField id="event-capacity" label="Cupos / Disponibilidad" hint="Opcional">
            <Input
              id="event-capacity"
              name="capacity"
              maxLength={80}
              defaultValue={event?.capacity ?? ''}
              placeholder="Ej. 20 cupos disponibles"
              className={adminInput}
            />
          </FormField>

          <FormField id="event-location" label="Ubicación" className="sm:col-span-2">
            <Input
              id="event-location"
              name="location"
              required
              maxLength={200}
              defaultValue={event?.location}
              placeholder="Ej. Vivero Hortiadem Abunto, Cebror de Salitre, Buenos Aires"
              className={adminInput}
            />
          </FormField>

          <FormField
            id="event-location-url"
            label="Enlace de Google Maps o Waze"
            hint="Opcional — mostrará un botón de mapa"
            className="sm:col-span-2"
          >
            <Input
              id="event-location-url"
              name="locationUrl"
              type="url"
              defaultValue={event?.locationUrl ?? ''}
              placeholder="https://maps.google.com/..."
              className={adminInput}
            />
          </FormField>

          <FormField id="event-description" label="Detalles del evento" className="sm:col-span-2">
            <Textarea
              id="event-description"
              name="description"
              required
              maxLength={1000}
              rows={4}
              defaultValue={event?.description}
              placeholder="Describe actividades, invitados, qué incluye el taller o promociones..."
              className={adminTextarea}
            />
          </FormField>

          <FormField
            id="event-image"
            label="Imagen de portada (URL)"
            hint="Opcional — URL https o ruta /images/..."
            className="sm:col-span-2"
          >
            <Input
              id="event-image"
              name="image"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="/images/hero.png"
              className={adminInput}
            />
            <div className="mt-1 flex flex-wrap gap-1.5">
              {QUICK_IMAGES.map((img) => (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => setImageUrl(img.url)}
                  className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-emerald-100/80 transition-colors hover:bg-white/15 hover:text-white"
                >
                  {img.label}
                </button>
              ))}
            </div>
          </FormField>

          <FormField id="event-cta" label="Texto del botón de WhatsApp" hint="Opcional">
            <Input
              id="event-cta"
              name="ctaLabel"
              maxLength={60}
              defaultValue={event?.ctaLabel ?? 'Confirmar asistencia'}
              placeholder="Confirmar asistencia"
              className={adminInput}
            />
          </FormField>

          <FormField id="event-order" label="Orden" hint="Menor número aparece primero">
            <Input
              id="event-order"
              name="sortOrder"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              defaultValue={event?.sortOrder ?? 1}
              className={adminInput}
            />
          </FormField>

          <div className="flex flex-wrap gap-4 rounded-2xl border border-white/10 bg-white/5 p-3.5 sm:col-span-2">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-emerald-50">
              <input
                type="checkbox"
                name="isFeatured"
                defaultChecked={event?.isFeatured ?? false}
                className="size-4 rounded border-white/30 bg-white/10 accent-emerald-400"
              />
              Destacar como evento principal (cuenta regresiva grande)
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-emerald-50">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={event?.isActive ?? true}
                className="size-4 rounded border-white/30 bg-white/10 accent-emerald-400"
              />
              Visible en el sitio público
            </label>
          </div>

          <p role="alert" aria-live="polite" className="min-h-5 text-sm text-red-200 sm:col-span-2">
            {error}
          </p>

          <div className="flex flex-col-reverse gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              className={adminGhostButton}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending} className={adminPrimaryButton}>
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {isEdit ? 'Guardar cambios' : 'Crear evento'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
