export type SiteSettings = {
  logoUrl: string | null
  logoAlt: string
  brandName: string
  brandHighlight: string
  showBrandText: boolean
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  logoUrl: null,
  logoAlt: 'Logo de Hortiadem Abunto',
  brandName: 'Hortiadem',
  brandHighlight: 'Abunto',
  showBrandText: true,
}
