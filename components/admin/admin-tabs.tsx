'use client'

import { useState } from 'react'
import { Calendar, Image as ImageIcon, Plus, Sprout } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { NurseryEvent } from '@/lib/events'
import type { SiteSettings } from '@/lib/site-settings'
import { BrandSettingsPanel } from './brand-settings-panel'
import { EmailCampaignDialog } from './email-campaign-dialog'
import { EventsManager } from './events-manager'
import { InventoryStats } from './inventory-stats'
import { PlantFormDialog, type EditablePlant } from './plant-form-dialog'
import { PlantsTable } from './plants-table'
import { adminPrimaryButton } from './styles'

type Tab = 'inventory' | 'events' | 'brand'

export function AdminTabs({
  plants,
  events,
  siteSettings,
}: {
  plants: EditablePlant[]
  events: NurseryEvent[]
  siteSettings: SiteSettings
}) {
  const [activeTab, setActiveTab] = useState<Tab>('inventory')

  const tabs: { id: Tab; label: string; icon: typeof Sprout; count?: number }[] = [
    { id: 'inventory', label: 'Inventario', icon: Sprout, count: plants.length },
    { id: 'events', label: 'Eventos', icon: Calendar, count: events.length },
    { id: 'brand', label: 'Marca y logo', icon: ImageIcon },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="glass-green flex w-fit max-w-full flex-wrap gap-1 rounded-2xl p-1.5 sm:rounded-full">
        {tabs.map(({ id, label, icon: Icon, count }) => {
          const active = activeTab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              aria-pressed={active}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all sm:rounded-full sm:px-5 ${
                active
                  ? 'bg-emerald-200 text-emerald-950 shadow-sm'
                  : 'text-emerald-100/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
              {typeof count === 'number' ? (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-xs tabular-nums ${
                    active ? 'bg-emerald-950/15 text-emerald-950' : 'bg-white/10 text-emerald-100'
                  }`}
                >
                  {count}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>

      {activeTab === 'inventory' ? (
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-4xl font-medium text-balance text-emerald-50 sm:text-5xl">
                Inventario
              </h1>
              <p className="mt-1 text-emerald-100/70">
                Administra las plantas del catálogo de Abunto, sus precios en colones (₡) y fichas
                de producto.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <EmailCampaignDialog />
              <PlantFormDialog
                trigger={
                  <Button type="button" size="lg" className={adminPrimaryButton}>
                    <Plus className="size-4" aria-hidden="true" />
                    Nueva planta
                  </Button>
                }
              />
            </div>
          </div>

          <InventoryStats plants={plants} />
          <PlantsTable plants={plants} />
        </div>
      ) : null}

      {activeTab === 'events' ? (
        <>
          <h1 className="sr-only">Eventos del vivero</h1>
          <EventsManager events={events} />
        </>
      ) : null}

      {activeTab === 'brand' ? (
        <>
          <h1 className="sr-only">Marca y logo</h1>
          <BrandSettingsPanel initialSettings={siteSettings} />
        </>
      ) : null}
    </div>
  )
}
