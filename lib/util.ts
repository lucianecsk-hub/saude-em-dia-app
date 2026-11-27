import { format, parseISO } from 'date-fns'

export const hoje = () => format(new Date(), 'yyyy-MM-dd')

export function fmtData(d: string | null | undefined): string {
  if (!d) return '—'
  try { return format(parseISO(d), 'dd/MM/yyyy') } catch { return d }
}

export function idade(nasc: string | null): string {
  if (!nasc) return ''
  try {
    const n = parseISO(nasc), h = new Date()
    let a = h.getFullYear() - n.getFullYear()
    if (h.getMonth() < n.getMonth() || (h.getMonth() === n.getMonth() && h.getDate() < n.getDate())) a--
    return `${a} anos`
  } catch { return '' }
}

export type PosicaoValor = 'abaixo' | 'acima' | 'dentro' | 'sem_referencia'
export function posicaoValor(v: number | null, min: number | null, max: number | null): PosicaoValor {
  if (v === null || (min === null && max === null)) return 'sem_referencia'
  if (min !== null && v < min) return 'abaixo'
  if (max !== null && v > max) return 'acima'
  return 'dentro'
}

export const vazioParaNulo = (s: string): string | null => (s.trim() === '' ? null : s.trim())
export const numeroOuNulo = (s: string): number | null => {
  // Só aceita o texto inteiro como número ("1:80" ou "<0,5" continuam como texto).
  let t = s.trim()
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.')
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null
}
