/**
 * Formateador determinista para colones costarricenses (CRC).
 * Evita diferencias de hidratación entre servidor y cliente.
 */
export function formatCRC(amount: number): string {
  const rounded = Math.round(amount)
  const isNegative = rounded < 0
  const formatted = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')
  return `${isNegative ? '-' : ''}₡${formatted}`
}

export function formatCRCOrLabel(amount: number | null | undefined, emptyLabel = 'A pedido'): string {
  if (amount === null || amount === undefined) return emptyLabel
  return formatCRC(amount)
}

export function formatEventPrice(price: number | null | undefined): string {
  if (price === null || price === undefined || price <= 0) return 'Entrada gratuita'
  return formatCRC(price)
}
