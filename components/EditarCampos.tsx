'use client'

import { useState } from 'react'
import { Campo } from '@/components/Ui'

export type CampoEdicao = { chave: string; rotulo: string; opcoes?: Record<string, string>; data?: boolean; obrigatorio?: boolean }

// Formulário simples para corrigir um registro. Só grava ao tocar em Salvar.
export default function EditarCampos({ campos, inicial, salvar, cancelar }: {
  campos: CampoEdicao[]; inicial: Record<string, string>
  salvar: (v: Record<string, string>) => Promise<void>; cancelar: () => void
}) {
  const [v, setV] = useState(inicial)
  const [salvando, setSalvando] = useState(false)
  return (
    <form className="space-y-3 rounded-xl bg-brand-light/50 p-3" onSubmit={async e => { e.preventDefault(); setSalvando(true); await salvar(v); setSalvando(false) }}>
      <div className="grid sm:grid-cols-2 gap-2">
        {campos.map(c => (
          <Campo key={c.chave} rotulo={c.rotulo}>
            {c.opcoes ? (
              <select className="input" value={v[c.chave]} onChange={e => setV({ ...v, [c.chave]: e.target.value })}>
                {Object.entries(c.opcoes).map(([k, r]) => <option key={k} value={k}>{r}</option>)}
              </select>
            ) : (
              <input className="input" type={c.data ? 'date' : 'text'} required={c.obrigatorio} pattern={c.obrigatorio ? '.*\\S.*' : undefined}
                value={v[c.chave]} onChange={e => setV({ ...v, [c.chave]: e.target.value })} />
            )}
          </Campo>
        ))}
      </div>
      <div className="flex gap-2">
        <button className="btn-primary" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</button>
        <button type="button" className="btn-ghost" onClick={cancelar}>Cancelar</button>
      </div>
    </form>
  )
}
