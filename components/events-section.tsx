import {
  Calendar,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Sparkles,
  Ticket,
  Timer,
  Users,
} from 'lucide-react'
import { EventCountdown } from '@/components/event-countdown'
import { formatEventPrice } from '@/lib/currency'
import {
  buildEventWhatsAppUrl,
  formatEventDateCR,
  formatEventTimeCR,
  type NurseryEvent,
} from '@/lib/events'
import { getPublicEvents } from '@/lib/queries'

function FeaturedEventCard({ event }: { event: NurseryEvent }) {
  const whatsappUrl = buildEventWhatsAppUrl(event)

  return (
    <article className="glass-green overflow-hidden rounded-[2rem] border border-white/15">
      <div className="grid lg:grid-cols-12">
        <div className="relative min-h-64 overflow-hidden lg:col-span-5 lg:min-h-full">
          {event.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={event.image}
              alt={event.title}
              className="size-full object-cover transition-transform duration-700 hover:scale-105"
            />
          ) : (
            <div className="flex size-full min-h-64 flex-col items-center justify-center bg-gradient-to-br from-emerald-800/80 via-emerald-900/90 to-emerald-950 p-8 text-center">
              <Calendar className="size-12 text-emerald-300/80" aria-hidden="true" />
              <p className="mt-4 font-serif text-3xl font-medium text-emerald-50">
                {formatEventDateCR(event.startDate)}
              </p>
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-emerald-950/85 via-emerald-950/20 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-emerald-950/15 lg:to-emerald-950/60"
          />
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            <span className="glass-green-strong inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium tracking-wide text-emerald-50 uppercase">
              <Sparkles className="size-3.5 text-amber-200" aria-hidden="true" />
              {event.category}
            </span>
            {event.isFeatured ? (
              <span className="inline-flex items-center rounded-full bg-emerald-200/90 px-3 py-1 text-xs font-semibold text-emerald-950">
                Destacado
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-7 lg:p-10">
          <div className="flex flex-col gap-5">
            <div>
              <h3 className="font-serif text-3xl leading-tight font-semibold text-balance text-white sm:text-4xl lg:text-5xl">
                {event.title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-pretty text-emerald-50/80 sm:text-lg">
                {event.description}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium tracking-widest text-emerald-300 uppercase">
                Faltan para comenzar · Hora de Costa Rica
              </p>
              <EventCountdown
                startDate={event.startDate}
                startTime={event.startTime}
                duration={event.duration}
              />
            </div>

            <dl className="grid gap-3 pt-1 text-sm text-emerald-50/90 sm:grid-cols-2">
              <div className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-3">
                <Calendar className="mt-0.5 size-4 shrink-0 text-emerald-300" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-emerald-200/70">Fecha</dt>
                  <dd className="font-medium text-white">{formatEventDateCR(event.startDate)}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-emerald-300" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-emerald-200/70">Hora y duración</dt>
                  <dd className="font-medium text-white">
                    {formatEventTimeCR(event.startTime)} · {event.duration}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-3 sm:col-span-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-emerald-300" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <dt className="text-xs text-emerald-200/70">Ubicación</dt>
                  <dd className="font-medium text-white">
                    {event.location}
                    {event.locationUrl ? (
                      <a
                        href={event.locationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-2 inline-flex items-center gap-1 text-xs font-normal text-emerald-300 underline hover:text-white"
                      >
                        Ver mapa
                        <ExternalLink className="size-3" aria-hidden="true" />
                      </a>
                    ) : null}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-3">
                <Ticket className="mt-0.5 size-4 shrink-0 text-emerald-300" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-emerald-200/70">Entrada</dt>
                  <dd className="font-medium text-white">{formatEventPrice(event.price)}</dd>
                </div>
              </div>
              {event.capacity ? (
                <div className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-3">
                  <Users className="mt-0.5 size-4 shrink-0 text-emerald-300" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-emerald-200/70">Disponibilidad</dt>
                    <dd className="font-medium text-white">{event.capacity}</dd>
                  </div>
                </div>
              ) : null}
            </dl>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-200 px-6 py-3 text-sm font-semibold text-emerald-950 transition-all duration-200 hover:bg-white active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-200"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              {event.ctaLabel || 'Consultar por WhatsApp'}
            </a>
            {event.locationUrl ? (
              <a
                href={event.locationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-white inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-white/25"
              >
                <MapPin className="size-4" aria-hidden="true" />
                Cómo llegar
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  )
}

function SecondaryEventCard({ event }: { event: NurseryEvent }) {
  const whatsappUrl = buildEventWhatsAppUrl(event)

  return (
    <article className="glass-green flex h-full flex-col overflow-hidden rounded-3xl border border-white/15 transition-colors hover:bg-emerald-900/55">
      {event.image ? (
        <div className="relative aspect-[16/9] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={event.image} alt={event.title} className="size-full object-cover" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-transparent to-transparent"
          />
          <span className="glass-green-strong absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-medium tracking-wide text-emerald-50 uppercase">
            {event.category}
          </span>
        </div>
      ) : null}

      <div className="flex flex-1 flex-col gap-4 p-6">
        <div>
          {!event.image ? (
            <span className="mb-2 inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-xs font-medium text-emerald-200 uppercase">
              {event.category}
            </span>
          ) : null}
          <h3 className="font-serif text-2xl leading-snug font-semibold text-white">
            {event.title}
          </h3>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-emerald-50/75">
            {event.description}
          </p>
        </div>

        <EventCountdown
          startDate={event.startDate}
          startTime={event.startTime}
          duration={event.duration}
          compact
        />

        <ul className="flex flex-col gap-2 text-xs text-emerald-100/85 sm:text-sm">
          <li className="flex items-center gap-2">
            <Calendar className="size-4 shrink-0 text-emerald-300" aria-hidden="true" />
            <span>
              {formatEventDateCR(event.startDate)} · {formatEventTimeCR(event.startTime)}
            </span>
          </li>
          <li className="flex items-center gap-2">
            <Timer className="size-4 shrink-0 text-emerald-300" aria-hidden="true" />
            <span>Duración: {event.duration}</span>
          </li>
          <li className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-emerald-300" aria-hidden="true" />
            <span className="min-w-0">
              {event.location}
              {event.locationUrl ? (
                <a
                  href={event.locationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-1.5 text-emerald-300 underline hover:text-white"
                >
                  Mapa
                </a>
              ) : null}
            </span>
          </li>
        </ul>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          <span className="font-serif text-xl font-semibold text-emerald-100 tabular-nums">
            {formatEventPrice(event.price)}
          </span>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-white inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/25 sm:text-sm"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            {event.ctaLabel || 'Consultar'}
          </a>
        </div>
      </div>
    </article>
  )
}

export async function EventsSection() {
  const events = await getPublicEvents()
  const [featured, ...rest] = events

  return (
    <section
      id="eventos"
      className="relative isolate overflow-hidden bg-emerald-950 px-4 py-24 text-emerald-50 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="absolute -top-32 -right-32 -z-10 size-[34rem] rounded-full bg-emerald-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 -left-40 -z-10 size-[32rem] rounded-full bg-lime-400/10 blur-3xl"
      />

      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium tracking-widest text-emerald-300 uppercase">
            Agenda del vivero
          </p>
          <h2 className="mt-3 font-serif text-4xl leading-tight font-medium tracking-tight text-balance text-white sm:text-6xl">
            Próximos <span className="text-emerald-300 italic">eventos</span>
          </h2>
          <p className="mt-4 text-lg text-pretty text-emerald-100/75">
            Exposiciones, talleres prácticos y ventas especiales en Costa Rica. Acompáñanos en vivo.
          </p>
        </div>

        {featured ? (
          <div className="mt-14 flex flex-col gap-6">
            <FeaturedEventCard event={featured} />
            {rest.length > 0 ? (
              <ul className="grid gap-6 md:grid-cols-2">
                {rest.map((event) => (
                  <li key={event.id}>
                    <SecondaryEventCard event={event} />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : (
          <div className="glass-green mx-auto mt-14 max-w-xl rounded-3xl p-10 text-center">
            <Calendar className="mx-auto size-10 text-emerald-300" aria-hidden="true" />
            <h3 className="mt-4 font-serif text-2xl font-medium text-white">
              Muy pronto anunciaremos nuevas fechas
            </h3>
            <p className="mt-2 text-sm text-emerald-100/75">
              Estamos preparando nuestras próximas ferias, exposiciones y talleres en el vivero.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
