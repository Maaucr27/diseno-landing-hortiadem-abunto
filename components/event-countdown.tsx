'use client'

import { useEffect, useState } from 'react'
import { Radio } from 'lucide-react'
import {
  getCountdownParts,
  getEventStatus,
  parseEventStartMs,
  type EventStatus,
} from '@/lib/events'

type Props = {
  startDate: string
  startTime: string
  duration: string
  compact?: boolean
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function EventCountdown({ startDate, startTime, duration, compact = false }: Props) {
  const [nowMs, setNowMs] = useState<number | null>(null)

  useEffect(() => {
    setNowMs(Date.now())
    const timer = window.setInterval(() => {
      setNowMs(Date.now())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const targetMs = parseEventStartMs({ startDate, startTime })
  const status: EventStatus = nowMs === null ? 'upcoming' : getEventStatus({ startDate, startTime, duration }, nowMs)
  const parts = nowMs === null ? null : getCountdownParts(targetMs, nowMs)

  if (status === 'live') {
    return (
      <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-300/50 bg-emerald-500/25 px-4 py-2 text-sm font-medium text-emerald-100">
        <Radio className="size-4 animate-pulse text-emerald-300" aria-hidden="true" />
        Evento en curso ahora mismo
      </div>
    )
  }

  if (status === 'ended') {
    return (
      <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-emerald-100/75">
        Evento finalizado
      </div>
    )
  }

  const units = [
    { label: 'Días', value: parts ? pad(parts.days) : '--' },
    { label: 'Horas', value: parts ? pad(parts.hours) : '--' },
    { label: 'Min', value: parts ? pad(parts.minutes) : '--' },
    { label: 'Seg', value: parts ? pad(parts.seconds) : '--' },
  ]

  if (compact) {
    return (
      <div
        className="grid grid-cols-4 gap-2"
        role="timer"
        aria-live="off"
        aria-label="Cuenta regresiva del evento"
      >
        {units.map((unit) => (
          <div
            key={unit.label}
            className="flex flex-col items-center rounded-xl border border-white/15 bg-emerald-950/60 px-2 py-2"
          >
            <span className="font-serif text-xl leading-none font-semibold text-white tabular-nums">
              {unit.value}
            </span>
            <span className="mt-1 text-[10px] tracking-wider text-emerald-200/75 uppercase">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      className="grid grid-cols-4 gap-2.5 sm:gap-3.5"
      role="timer"
      aria-live="off"
      aria-label="Cuenta regresiva del evento"
    >
      {units.map((unit) => (
        <div
          key={unit.label}
          className="glass-white flex flex-col items-center justify-center rounded-2xl px-2 py-3.5 sm:px-4 sm:py-4"
        >
          <span className="font-serif text-3xl leading-none font-semibold text-white tabular-nums sm:text-5xl">
            {unit.value}
          </span>
          <span className="mt-1.5 text-[11px] font-medium tracking-widest text-emerald-200/80 uppercase sm:text-xs">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  )
}
