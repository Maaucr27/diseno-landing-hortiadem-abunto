'use client'

import { createContext, useContext, type ReactNode } from 'react'
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '@/lib/site-settings'

const SiteSettingsContext = createContext<SiteSettings>(DEFAULT_SITE_SETTINGS)

export function SiteSettingsProvider({
  initialSettings,
  children,
}: {
  initialSettings: SiteSettings
  children: ReactNode
}) {
  return (
    <SiteSettingsContext.Provider value={initialSettings}>{children}</SiteSettingsContext.Provider>
  )
}

export function useSiteSettings(): SiteSettings {
  return useContext(SiteSettingsContext)
}
