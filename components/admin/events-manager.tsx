'use client'

import { useEffect, useState, useTransition } from 'react'
import {
  Calendar,
  Clock,
  Eye,
  EyeOff,
  MapPin,
  Pencil,
  Plus,
  Star,
  Ticket,
} from 'lucide-react'
import { toast } from 'sonner'
import { toggleEventFlag } from '@/app/actions/events'
import { Button } from '@/components/ui/button'
import { formatEventPrice } from '@/lib/currency'
import {
  formatEventDateCR,
  formatEventTimeCR,
  getEventStatus,
  type NurseryEvent,
} from '@/lib/events'
import { DeleteEventButton } from './delete-event-button'
import { EventFormDialog } from './event-form-dialog'
import { adminGhostButton, adminPrimaryButton } from './styles'

function StatusBadge({ event, nowMs }: { event: NurseryEvent; nowMs: number | null }) {
  if (!event.isActive) {
    return (
      <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-xs text-emerald-100/70">
        Oculto
      </span>
    )
  }
  if (nowMs === null) {
    return (
      <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-xs text-emerald-100/70">
        Activo
      </span>
    )
  }
  const status = getEventStatus(event, nowMs)
  if (status === 'live') {
    return (
      <span className="inline-flex rounded-full border border-emerald-300/50 bg-emerald-400/25 px-2.5 py-0.5 text-xs font-medium text-emerald-100">
        En curso
      </span>
    )
  }
  if (status === 'ended') {
    return (
      <span className="inline-flex rounded-full border border-amber-200/30 bg-amber-400/15 px-2.5 py-0.5 text-xs text-amber-100">
        Finalizado
      </span>
    )
  }
  return (
    <span className="inline-flex rounded-full border border-sky-200/30 bg-sky-400/15 px-2.5 py-0.5 text-xs text-sky-100">
      Próximo
    </span>
  )
}

function QuickToggle({
  event,
  flag,
  activeLabel,
  inactiveLabel,
}: {
  event: NurseryEvent
  flag: 'isFeatured' | 'isActive'
  activeLabel: string
  inactiveLabel: string
}) {
  const [pending, startTransition] = useTransition()
  const isOn = event[flag]

  function handleClick() {
    startTransition(async () => {
      const result = await toggleEventFlag(event.id, flag, !isOn)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(
        flag === 'isFeatured'
          ? !isOn
            ? 'Evento destacado'
            : 'Se quitó destacado'
          : !isOn
            ? 'Evento visible'
            : 'Evento oculto',
      )
    })
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      disabled={pending}
      onClick={handleClick}
      aria-label={isOn ? activeLabel : inactiveLabel}
      title={isOn ? activeLabel : inactiveLabel}
      className={`size-9 ${adminGhostButton} ${
        isOn
          ? flag === 'isFeatured'
            ? 'border-amber-200/50 bg-amber-300/20 text-amber-200 hover:bg-amber-300/30'
            : 'border-emerald-300/50 bg-emerald-400/20 text-emerald-200 hover:bg-emerald-400/30'
          : ''
      }`}
    >
      {flag === 'isFeatured' ? (
        <Star className={`size-4 ${isOn ? 'fill-current' : ''}`} aria-hidden="true" />
      ) : isOn ? (
        <Eye className="size-4" aria-hidden="true" />
      ) : (
        <EyeOff className="size-4" aria-hidden="true" />
      )}
    </Button>
  )
}

export function EventsManager({ events }: { events: NurseryEvent[] }) {
  const [nowMs, setNowMs] = useState<number | null>(null)

  useEffect(() => {
    setNowMs(Date.now())
  }, [])

  const activeCount = events.filter((e) => e.isActive).length
  const upcomingCount =
    nowMs === null
      ? activeCount
      : events.filter((e) => e.isActive && getEventStatus(e, nowMs) === 'upcoming').length

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-medium text-emerald-50 sm:text-4xl">
            Eventos y cuenta regresiva
          </h2>
          <p className="mt-1 text-sm text-emerald-100/70 sm:text-base">
            Crea y edita ferias, talleres o exposiciones con fecha, hora (CR), duración y ubicación.
          </p>
        </div>
        <EventFormDialog
          trigger={
            <Button type="button" size="lg" className={adminPrimaryButton}>
              <Plus className="size-4" aria-hidden="true" />
              Nuevo evento
            </Button>
          }
        />
      </div>

      <dl className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total eventos', value: events.length },
          { label: 'Visibles / Activos', value: activeCount },
          { label: 'Próximos', value: upcomingCount },
        ].map((stat) => (
          <div key={stat.label} className="glass-green rounded-2xl p-4 text-emerald-50 sm:p-5">
            <dt className="text-xs text-emerald-100/70 sm:text-sm">{stat.label}</dt>
            <dd className="mt-2 font-serif text-3xl font-medium tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>

      {events.length === 0 ? (
        <div className="glass-green rounded-3xl p-10 text-center text-emerald-100/80">
          Aún no hay eventos registrados. Haz clic en &quot;Nuevo evento&quot; para crear el primero.
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {events.map((event) => (
            <li
              key={event.id}
              className="glass-green flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 flex-1 items-start gap-4">
                {event.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={event.image}
                    alt={event.title}
                    className="hidden size-20 shrink-0 rounded-2xl border border-white/15 object-cover sm:block"
                  />
                ) : (
                  <div className="hidden size-20 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-emerald-300 sm:flex">
                    <Calendar className="size-7" aria-hidden="true" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium tracking-wider text-emerald-300 uppercase">
                      {event.category}
                    </span>
                    <StatusBadge event={event} nowMs={nowMs} />
                    {event.isFeatured ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-300/20 px-2.5 py-0.5 text-xs font-medium text-amber-200">
                        <Star className="size-3 fill-current" aria-hidden="true" />
                        Principal
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-1 font-serif text-2xl font-medium text-white">{event.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-emerald-100/75">
                    {event.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-emerald-100/80">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="size-3.5 text-emerald-300" aria-hidden="true" />
                      {formatEventDateCR(event.startDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3.5 text-emerald-300" aria-hidden="true" />
                      {formatEventTimeCR(event.startTime)} · {event.duration}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3.5 text-emerald-300" aria-hidden="true" />
                      {event.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Ticket className="size-3.5 text-emerald-300" aria-hidden="true" />
                      {formatEventPrice(event.price)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-end gap-2">
                <QuickToggle
                  event={event}
                  flag="isFeatured"
                  activeLabel="Quitar como principal"
                  inactiveLabel="Destacar como principal"
                />
                <QuickToggle
                  event={event}
                  flag="isActive"
                  activeLabel="Ocultar del sitio"
                  inactiveLabel="Mostrar en el sitio"
                />
                <EventFormDialog
                  event={event}
                  trigger={
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label={`Editar ${event.title}`}
                      className={`size-9 ${adminGhostButton}`}
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </Button>
                  }
                />
                <DeleteEventButton id={event.id} title={event.title} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
