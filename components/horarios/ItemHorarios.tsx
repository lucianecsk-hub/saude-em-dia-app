'use client'

import { Plus, X } from 'lucide-react'
import { Horarios, MINUTOS_PADRAO, NOME_REFEICAO, Quando, Refeicao, Regra, Tomada } from '@/lib/agenda'
import { Campo } from '@/components/Ui'

const ROTULO_QUANDO: Record<Quando, string> = {
  jejum: 'Em jejum', antes: 'Antes da refeição', com: 'Junto com a refeição', depois: 'Depois da refeição',
  deitar: 'Antes de dormir', fixo: 'Em horário marcado',
}

export default function ItemHorarios({ nome, dose, valor, outros, mudar }: {
  nome: string; dose: string | null; valor: Horarios; outros: { id: string; nome: string }[]; mudar: (h: Horarios) => void
}) {
  const tomada = (n: number, campos: Partial<Tomada>) => mudar({ ...valor, tomadas: valor.tomadas.map((t, i) => i === n ? { ...t, ...campos } : t) })
  const regra = (n: number, campos: Partial<Regra>) => mudar({ ...valor, regras: valor.regras.map((r, i) => i === n ? { ...r, ...campos } : r) })
  const numero = (v: string) => Math.max(0, Math.min(720, Math.round(Number(v) || 0)))

  return (
    <li className="card space-y-3">
      <h3 className="font-bold text-lg">{nome} <span className="text-ink-soft font-normal">{dose}</span></h3>

      {valor.tomadas.map((t, n) => (
        <div key={n} className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-end">
          <Campo rotulo={`${n + 1}ª tomada`} className="col-span-2 sm:col-span-1">
            <select className="input" value={t.quando} onChange={e => {
              const quando = e.target.value as Quando
              tomada(n, { quando, refeicao: ['antes', 'com', 'depois'].includes(quando) ? t.refeicao ?? 'cafe' : undefined, minutos: undefined, hora: undefined })
            }}>
              {Object.entries(ROTULO_QUANDO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Campo>
          {['antes', 'com', 'depois'].includes(t.quando) && (
            <Campo rotulo="Qual refeição">
              <select className="input" value={t.refeicao ?? 'cafe'} onChange={e => tomada(n, { refeicao: e.target.value as Refeicao })}>
                {Object.entries(NOME_REFEICAO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Campo>
          )}
          {['jejum', 'antes', 'depois', 'deitar'].includes(t.quando) && (
            <Campo rotulo={t.quando === 'jejum' ? 'Min. antes do café' : t.quando === 'deitar' ? 'Min. antes de dormir' : 'Pelo menos (min)'}>
              <input className="input" type="number" min={0} max={720} step={5} value={t.minutos ?? MINUTOS_PADRAO} onChange={e => tomada(n, { minutos: numero(e.target.value) })} />
            </Campo>
          )}
          {t.quando === 'fixo' && <Campo rotulo="Horário"><input className="input" type="time" value={t.hora ?? ''} onChange={e => tomada(n, { hora: e.target.value })} /></Campo>}
          <button type="button" className="btn-ghost" aria-label={`Tirar ${n + 1}ª tomada de ${nome}`} onClick={() => mudar({ ...valor, tomadas: valor.tomadas.filter((_, i) => i !== n) })}><X className="w-5 h-5" aria-hidden /> Tirar</button>
        </div>
      ))}

      {valor.regras.map((r, n) => (
        <div key={n} className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-end rounded-xl bg-brand-light/50 p-2">
          <Campo rotulo="Regra">
            <select className="input" value={r.tipo} onChange={e => regra(n, { tipo: e.target.value as Regra['tipo'] })}>
              <option value="longe">Ficar longe de</option><option value="depois">Tomar depois de</option>
            </select>
          </Campo>
          <Campo rotulo="Qual item">
            <select className="input" value={r.item} onChange={e => regra(n, { item: e.target.value })}>
              {!outros.some(o => o.id === r.item) && <option value={r.item}>Item suspenso ou removido (regra ignorada)</option>}
              {outros.map(o => <option key={o.id} value={o.id}>{o.nome}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Pelo menos (min)">
            <input className="input" type="number" min={0} max={720} step={5} value={r.minutos} onChange={e => regra(n, { minutos: numero(e.target.value) })} />
          </Campo>
          <button type="button" className="btn-ghost" onClick={() => mudar({ ...valor, regras: valor.regras.filter((_, i) => i !== n) })}><X className="w-5 h-5" aria-hidden /> Tirar regra</button>
        </div>
      ))}

      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-secondary" onClick={() => mudar({ ...valor, tomadas: [...valor.tomadas, { quando: 'jejum' }] })}><Plus className="w-5 h-5" aria-hidden /> Horário</button>
        <button type="button" className="btn-secondary" disabled={!outros.length} onClick={() => mudar({ ...valor, regras: [...valor.regras, { tipo: 'longe', item: outros[0].id, minutos: 120 }] })}><Plus className="w-5 h-5" aria-hidden /> Regra de intervalo</button>
      </div>
      <label className="flex items-center gap-3 min-h-[44px]">
        <input type="checkbox" className="w-5 h-5 accent-brand" checked={!!valor.biotina} onChange={e => mudar({ ...valor, biotina: e.target.checked })} />
        Contém biotina
      </label>
    </li>
  )
}
