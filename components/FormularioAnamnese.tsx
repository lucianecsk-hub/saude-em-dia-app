'use client'

import { Fragment } from 'react'
import {
  CELULA, CELULA_OBS, DETALHE, Dados, Item, lista, MED, MODELO, MULTI_OUTRO, Secao,
} from '@/lib/anamnese-modelo'

type Props = { dados: Dados; mudar: (k: string, v: string) => void }
const Grupo = ({ rot, children }: { rot: string; children: React.ReactNode }) => (
  <fieldset className="space-y-2"><legend className="label">{rot}</legend>{children}</fieldset>
)

function Opcao({ tipo, nome, rot, marcado, aoMudar }: { tipo: 'radio' | 'checkbox'; nome: string; rot: string; marcado: boolean; aoMudar: () => void }) {
  return (
    <label className="flex items-start gap-2 min-h-[36px] cursor-pointer">
      <input type={tipo} name={nome} checked={marcado} onChange={aoMudar} className="w-5 h-5 mt-0.5 accent-brand shrink-0" />
      <span>{rot}</span>
    </label>
  )
}

function Campo1({ it, d, mudar }: { it: Item; d: Dados; mudar: Props['mudar'] }) {
  switch (it.t) {
    case 'sub': return <h3 className="font-bold text-brand text-lg pt-2">{it.rot}</h3>
    case 'aviso': return <p className="text-ink-soft">{it.rot}</p>
    case 'texto':
      return (
        <label className="block"><span className="label">{it.rot}</span>
          {it.longo
            ? <textarea className="input min-h-[80px]" value={d[it.k] ?? ''} onChange={e => mudar(it.k, e.target.value)} />
            : <input className="input" type={it.tipo ?? 'text'} inputMode={it.tipo === 'number' ? 'numeric' : undefined} value={d[it.k] ?? ''} onChange={e => mudar(it.k, e.target.value)} />}
        </label>
      )
    case 'escolha':
      return (
        <Grupo rot={it.rot}>
          <div className="flex flex-wrap gap-x-5">
            {it.ops.map(o => <Opcao key={o} tipo="radio" nome={it.k} rot={o} marcado={d[it.k] === o} aoMudar={() => mudar(it.k, d[it.k] === o ? '' : o)} />)}
          </div>
          {it.detalhe && d[it.k] === it.detalheSe && (
            <input className="input" aria-label={it.detalhe} placeholder={it.detalhe} value={d[DETALHE(it.k)] ?? ''} onChange={e => mudar(DETALHE(it.k), e.target.value)} />
          )}
        </Grupo>
      )
    case 'multi': {
      const sel = lista(d[it.k])
      const alterna = (o: string) => mudar(it.k, (sel.includes(o) ? sel.filter(x => x !== o) : [...sel, o]).join('|'))
      return (
        <Grupo rot={it.rot}>
          <div className="grid sm:grid-cols-2 gap-x-5">
            {it.ops.map(o => <Opcao key={o} tipo="checkbox" nome={it.k} rot={o} marcado={sel.includes(o)} aoMudar={() => alterna(o)} />)}
          </div>
          {it.outro && <input className="input" aria-label={it.outro} placeholder={`${it.outro}:`} value={d[MULTI_OUTRO(it.k)] ?? ''} onChange={e => mudar(MULTI_OUTRO(it.k), e.target.value)} />}
        </Grupo>
      )
    }
    case 'condicoes':
      return (
        <Grupo rot={it.rot}>
          <div className="space-y-2">
            {it.linhas.map((l, i) => (
              <div key={l} className="rounded-xl border border-brand-line p-3 space-y-2">
                <p className="font-semibold">{l}</p>
                <div className="flex flex-wrap items-center gap-x-5">
                  {['Sim', 'Não'].map(o => <Opcao key={o} tipo="radio" nome={CELULA(it.k, i)} rot={o} marcado={d[CELULA(it.k, i)] === o} aoMudar={() => mudar(CELULA(it.k, i), d[CELULA(it.k, i)] === o ? '' : o)} />)}
                </div>
                {d[CELULA(it.k, i)] === 'Sim' && (
                  <input className="input" aria-label={`Tratamento / observações: ${l}`} placeholder="Tratamento / observações" value={d[CELULA_OBS(it.k, i)] ?? ''} onChange={e => mudar(CELULA_OBS(it.k, i), e.target.value)} />
                )}
              </div>
            ))}
          </div>
        </Grupo>
      )
    case 'meds':
      return (
        <Grupo rot={it.rot}>
          <div className="space-y-2">
            {Array.from({ length: it.n }, (_, i) => (
              <div key={i} className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-xl border border-brand-line p-3">
                <input className="input col-span-2 sm:col-span-1" aria-label={`Medicamento ${i + 1}`} placeholder="Medicamento" value={d[MED(it.k, i, 'med')] ?? ''} onChange={e => mudar(MED(it.k, i, 'med'), e.target.value)} />
                <input className="input" aria-label={`Dose ${i + 1}`} placeholder="Dose" value={d[MED(it.k, i, 'dose')] ?? ''} onChange={e => mudar(MED(it.k, i, 'dose'), e.target.value)} />
                <input className="input" aria-label={`Frequência ${i + 1}`} placeholder="Frequência" value={d[MED(it.k, i, 'freq')] ?? ''} onChange={e => mudar(MED(it.k, i, 'freq'), e.target.value)} />
                <div className="flex items-center gap-4 col-span-2 sm:col-span-1">
                  <span className="text-sm text-ink-soft">Médico?</span>
                  {['Sim', 'Não'].map(o => <Opcao key={o} tipo="radio" nome={MED(it.k, i, 'presc')} rot={o} marcado={d[MED(it.k, i, 'presc')] === o} aoMudar={() => mudar(MED(it.k, i, 'presc'), d[MED(it.k, i, 'presc')] === o ? '' : o)} />)}
                </div>
              </div>
            ))}
          </div>
        </Grupo>
      )
    case 'freq':
      return (
        <Grupo rot={it.rot}>
          <div className="space-y-2">
            {it.linhas.map((l, i) => (
              <div key={l} className="flex flex-wrap items-center justify-between gap-x-5 rounded-xl border border-brand-line p-3">
                <span className="font-semibold">{l}</span>
                <div className="flex flex-wrap gap-x-4">
                  {it.ops.map(o => <Opcao key={o} tipo="radio" nome={CELULA(it.k, i)} rot={o} marcado={d[CELULA(it.k, i)] === o} aoMudar={() => mudar(CELULA(it.k, i), d[CELULA(it.k, i)] === o ? '' : o)} />)}
                </div>
              </div>
            ))}
          </div>
        </Grupo>
      )
  }
}

export default function FormularioAnamnese({ dados, mudar }: Props) {
  return (
    <div className="space-y-4">
      {MODELO.map((s: Secao) => (
        <section key={s.id} className={`card space-y-4 ${s.interna ? 'bg-brand-light/40' : ''}`}>
          <h2 className="h-section">{s.titulo}</h2>
          {s.intro && <p className="text-ink-soft">{s.intro}</p>}
          {s.itens.map((it, i) => <Fragment key={i}><Campo1 it={it} d={dados} mudar={mudar} /></Fragment>)}
        </section>
      ))}
    </div>
  )
}
