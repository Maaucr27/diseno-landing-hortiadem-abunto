'use client'

import { useRef, useState, useTransition, type ChangeEvent, type FormEvent } from 'react'
import { ImagePlus, Loader2, RotateCcw, Save, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { updateSiteSettings } from '@/app/actions/settings'
import { BrandLogo } from '@/components/brand-logo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '@/lib/site-settings'
import { adminGhostButton, adminInput, adminPrimaryButton } from './styles'

const MAX_UPLOAD_BYTES = 650 * 1024

export function BrandSettingsPanel({ initialSettings }: { initialSettings: SiteSettings }) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [logoUrl, setLogoUrl] = useState(initialSettings.logoUrl ?? '')
  const [logoAlt, setLogoAlt] = useState(initialSettings.logoAlt)
  const [brandName, setBrandName] = useState(initialSettings.brandName)
  const [brandHighlight, setBrandHighlight] = useState(initialSettings.brandHighlight)
  const [showBrandText, setShowBrandText] = useState(initialSettings.showBrandText)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const previewSettings: SiteSettings = {
    logoUrl: logoUrl.trim() || null,
    logoAlt: logoAlt.trim() || DEFAULT_SITE_SETTINGS.logoAlt,
    brandName: brandName.trim() || DEFAULT_SITE_SETTINGS.brandName,
    brandHighlight: brandHighlight.trim(),
    showBrandText,
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml']
    if (!validTypes.includes(file.type)) {
      setError('Formato no soportado. Usa PNG, JPG, WebP o SVG.')
      event.target.value = ''
      return
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setError(
        `El archivo pesa ${(file.size / 1024).toFixed(0)} KB. Usa una imagen menor a 650 KB o pega una URL.`,
      )
      event.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoUrl(reader.result)
        setError(null)
        toast.info('Logo cargado en la vista previa. Haz clic en "Guardar marca y logo".')
      }
    }
    reader.onerror = () => {
      setError('No se pudo leer el archivo seleccionado.')
    }
    reader.readAsDataURL(file)
  }

  function handleResetDefault() {
    setLogoUrl('')
    setLogoAlt(DEFAULT_SITE_SETTINGS.logoAlt)
    setBrandName(DEFAULT_SITE_SETTINGS.brandName)
    setBrandHighlight(DEFAULT_SITE_SETTINGS.brandHighlight)
    setShowBrandText(true)
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData()
    formData.set('logoUrl', logoUrl.trim())
    formData.set('logoAlt', logoAlt.trim())
    formData.set('brandName', brandName.trim())
    formData.set('brandHighlight', brandHighlight.trim())
    formData.set('showBrandText', String(showBrandText))

    startTransition(async () => {
      setError(null)
      const result = await updateSiteSettings(formData)
      if (!result.ok) {
        setError(result.error)
        return
      }
      toast.success('Marca y logo actualizados en todo el sitio')
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-serif text-3xl font-medium text-emerald-50 sm:text-4xl">
          Marca y logo
        </h2>
        <p className="mt-1 text-sm text-emerald-100/70 sm:text-base">
          Sube el logo de tu empresa o indica una URL. Se mostrará automáticamente en la barra de
          navegación, el pie de página y el panel de administración.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={handleSubmit} className="glass-green flex flex-col gap-5 rounded-3xl p-6 lg:col-span-3">
          <div className="flex flex-col gap-2">
            <Label className="text-emerald-50">Subir archivo de logo</Label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleFileChange}
                className="sr-only"
                id="logo-file-input"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className={adminGhostButton}
              >
                <ImagePlus className="size-4" aria-hidden="true" />
                Elegir imagen (PNG, SVG, JPG, WebP)
              </Button>
              {logoUrl ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setLogoUrl('')
                    if (fileInputRef.current) fileInputRef.current.value = ''
                  }}
                  className={`${adminGhostButton} hover:border-red-300/40 hover:bg-red-500/20 hover:text-red-100`}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  Quitar logo
                </Button>
              ) : null}
            </div>
            <p className="text-xs text-emerald-100/60">
              Recomendado: PNG o SVG con fondo transparente, máximo 650 KB.
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="logo-url" className="text-emerald-50">
              O pega la URL / ruta del logo
            </Label>
            <Input
              id="logo-url"
              name="logoUrl"
              value={logoUrl.startsWith('data:') ? '' : logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder={
                logoUrl.startsWith('data:')
                  ? 'Imagen subida localmente (puedes escribir una URL para reemplazarla)'
                  : 'https://tu-sitio.com/logo.png o /images/logo.png'
              }
              className={adminInput}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="brand-name" className="text-emerald-50">
                Nombre principal
              </Label>
              <Input
                id="brand-name"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                maxLength={50}
                placeholder="Hortiadem"
                className={adminInput}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="brand-highlight" className="text-emerald-50">
                Segunda palabra (cursiva verde)
              </Label>
              <Input
                id="brand-highlight"
                value={brandHighlight}
                onChange={(e) => setBrandHighlight(e.target.value)}
                maxLength={50}
                placeholder="Abunto"
                className={adminInput}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="logo-alt" className="text-emerald-50">
              Texto alternativo del logo (accesibilidad)
            </Label>
            <Input
              id="logo-alt"
              value={logoAlt}
              onChange={(e) => setLogoAlt(e.target.value)}
              maxLength={120}
              placeholder="Logo de Hortiadem Abunto"
              className={adminInput}
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-sm text-emerald-50">
            <input
              type="checkbox"
              checked={showBrandText}
              onChange={(e) => setShowBrandText(e.target.checked)}
              className="size-4 rounded border-white/30 bg-white/10 accent-emerald-400"
            />
            Mostrar el nombre junto al logo (si desactivas, solo se verá la imagen del logo)
          </label>

          {error ? (
            <p role="alert" className="text-sm text-red-200">
              {error}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={handleResetDefault}
              className={adminGhostButton}
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Restaurar predeterminado
            </Button>

            <Button type="submit" disabled={pending} className={adminPrimaryButton}>
              {pending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              Guardar marca y logo
            </Button>
          </div>
        </form>

        <div className="flex flex-col gap-4 lg:col-span-2">
          <div className="glass-green rounded-3xl p-6">
            <p className="text-xs font-medium tracking-widest text-emerald-300 uppercase">
              Vista previa en barra superior
            </p>
            <div className="glass-green-strong mt-4 flex items-center justify-between rounded-full px-5 py-3 text-emerald-50">
              <BrandLogo variant="navbar" overrideSettings={previewSettings} />
              <span className="hidden rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-950 sm:inline">
                Ver catálogo
              </span>
            </div>
          </div>

          <div className="glass-green rounded-3xl p-6">
            <p className="text-xs font-medium tracking-widest text-emerald-300 uppercase">
              Vista previa en pie de página
            </p>
            <div className="mt-4 rounded-2xl border border-white/10 bg-emerald-950/70 p-6 text-emerald-50">
              <BrandLogo variant="footer" overrideSettings={previewSettings} />
              <p className="mt-3 text-xs text-emerald-100/70">
                Vivero boutique de rosas del desierto, cactos de colección, suculentas y orquídeas.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
