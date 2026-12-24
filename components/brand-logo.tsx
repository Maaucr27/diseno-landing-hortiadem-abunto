'use client'

import { Leaf, Sprout } from 'lucide-react'
import { useSiteSettings } from '@/components/site-settings-provider'
import type { SiteSettings } from '@/lib/site-settings'

type Variant = 'navbar' | 'footer' | 'admin'

export function BrandLogo({
  variant = 'navbar',
  overrideSettings,
}: {
  variant?: Variant
  overrideSettings?: SiteSettings
}) {
  const contextSettings = useSiteSettings()
  const settings = overrideSettings ?? contextSettings
  const hasLogo = Boolean(settings.logoUrl && settings.logoUrl.trim())
  const showText = settings.showBrandText || !hasLogo

  const imgClass =
    variant === 'footer'
      ? 'h-12 w-auto max-w-44 rounded-xl object-contain'
      : variant === 'admin'
        ? 'h-8 w-auto max-w-28 rounded-lg object-contain'
        : 'h-8 w-auto max-w-28 rounded-lg object-contain sm:h-9 sm:max-w-36'

  const iconClass =
    variant === 'footer'
      ? 'size-6 shrink-0 text-emerald-300'
      : variant === 'admin'
        ? 'size-5 shrink-0 text-emerald-200'
        : 'size-5 shrink-0 text-emerald-300'

  const textClass =
    variant === 'footer'
      ? 'font-serif text-3xl font-semibold tracking-tight'
      : variant === 'admin'
        ? 'truncate font-serif text-lg font-medium'
        : 'font-serif text-xl leading-none font-semibold tracking-tight'

  return (
    <span className="flex min-w-0 items-center gap-2.5">
      {hasLogo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={settings.logoUrl!}
          alt={settings.logoAlt || `${settings.brandName} ${settings.brandHighlight}`.trim()}
          className={imgClass}
        />
      ) : variant === 'admin' ? (
        <Leaf className={iconClass} aria-hidden="true" />
      ) : (
        <Sprout className={iconClass} aria-hidden="true" />
      )}

      {showText ? (
        <span className={textClass}>
          {settings.brandName}
          {settings.brandHighlight ? (
            <>
              {' '}
              <span className="text-emerald-300 italic">{settings.brandHighlight}</span>
            </>
          ) : null}
        </span>
      ) : null}
    </span>
  )
}
