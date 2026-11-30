import type { ItemProtocolo } from './tipos'

// Ordem escolhida com as setas; itens novos entram no final.
export function emOrdem(itens: ItemProtocolo[]): ItemProtocolo[] {
  const n = (i: ItemProtocolo) => i.horarios?.ordem ?? Number.MAX_SAFE_INTEGER
  return [...itens].sort((a, b) => n(a) - n(b) || a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id))
}
