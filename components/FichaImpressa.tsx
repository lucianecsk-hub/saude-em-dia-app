import {
  CELULA, CELULA_OBS, DETALHE, Dados, lista, MED, MODELO, MULTI_OUTRO,
} from '@/lib/anamnese-modelo'

const Caixa = ({ on }: { on: boolean }) => <span aria-hidden className="inline-block w-4 text-center mr-1">{on ? '☒' : '☐'}</span>
const Linha = ({ v }: { v?: string }) => <span className="inline-block min-w-[8rem] border-b border-ink/50 px-1 align-bottom">{v || ' '}</span>

// Ficha para impressão: em branco (dados vazios) ou preenchida.
export default function FichaImpressa({ dados, incluirInterna }: { dados: Dados; incluirInterna: boolean }) {
  const d = dados
  return (
    <div className="space-y-5 text-[15px] leading-snug">
      {MODELO.filter(s => incluirInterna || !s.interna).map(s => (
        <section key={s.id} className="space-y-2">
          <h2 className="text-lg font-bold text-brand border-b border-brand-line pb-1 break-after-avoid">{s.titulo}</h2>
          {s.intro && <p className="text-ink-soft">{s.intro}</p>}
          {s.itens.map((it, idx) => {
            switch (it.t) {
              case 'sub': return <h3 key={idx} className="font-bold pt-1">{it.rot}</h3>
              case 'aviso': return <p key={idx} className="text-ink-soft">{it.rot}</p>
              case 'texto':
                return <p key={idx} className="avoid-break"><b>{it.rot}:</b> {it.longo ? <span className="block min-h-[2.5rem] border-b border-ink/50 whitespace-pre-wrap">{d[it.k]}</span> : <Linha v={d[it.k]} />}</p>
              case 'escolha':
                return (
                  <p key={idx} className="avoid-break"><b>{it.rot}</b>{' '}
                    {it.ops.map(o => <span key={o} className="mr-3 whitespace-nowrap"><Caixa on={d[it.k] === o} />{o}</span>)}
                    {it.detalhe && <span> – {it.detalhe}: <Linha v={d[DETALHE(it.k)]} /></span>}
                  </p>
                )
              case 'multi':
                return (
                  <div key={idx} className="avoid-break"><p className="font-bold">{it.rot}</p>
                    <ul className="columns-1 sm:columns-2 print:columns-2">{it.ops.map(o => <li key={o}><Caixa on={lista(d[it.k]).includes(o)} />{o}</li>)}</ul>
                    {it.outro && <p>{it.outro}: <Linha v={d[MULTI_OUTRO(it.k)]} /></p>}
                  </div>
                )
              case 'condicoes':
                return (
                  <div key={idx} className="avoid-break"><p className="font-bold">{it.rot}</p>
                    <table className="w-full text-left border-collapse"><thead><tr className="text-sm border-b border-ink/40"><th className="py-1 pr-2">Condição</th><th className="px-2">Sim</th><th className="px-2">Não</th><th>Tratamento / observações</th></tr></thead>
                      <tbody>{it.linhas.map((l, i) => (
                        <tr key={l} className="border-b border-brand-line"><td className="py-1 pr-2">{l}</td>
                          <td className="px-2"><Caixa on={d[CELULA(it.k, i)] === 'Sim'} /></td><td className="px-2"><Caixa on={d[CELULA(it.k, i)] === 'Não'} /></td>
                          <td>{d[CELULA_OBS(it.k, i)]}</td></tr>))}</tbody></table>
                  </div>
                )
              case 'meds':
                return (
                  <div key={idx} className="avoid-break"><p className="font-bold">{it.rot}</p>
                    <table className="w-full text-left border-collapse"><thead><tr className="text-sm border-b border-ink/40"><th className="py-1 pr-2">Medicamento</th><th className="pr-2">Dose</th><th className="pr-2">Frequência</th><th>Prescrito por médico?</th></tr></thead>
                      <tbody>{Array.from({ length: it.n }, (_, i) => (
                        <tr key={i} className="border-b border-brand-line h-8"><td className="pr-2">{d[MED(it.k, i, 'med')]}</td><td className="pr-2">{d[MED(it.k, i, 'dose')]}</td><td className="pr-2">{d[MED(it.k, i, 'freq')]}</td>
                          <td><Caixa on={d[MED(it.k, i, 'presc')] === 'Sim'} />Sim <Caixa on={d[MED(it.k, i, 'presc')] === 'Não'} />Não</td></tr>))}</tbody></table>
                  </div>
                )
              case 'freq':
                return (
                  <div key={idx} className="avoid-break"><p className="font-bold">{it.rot}</p>
                    <table className="w-full text-left border-collapse"><thead><tr className="text-sm border-b border-ink/40"><th className="py-1 pr-2">Sensação</th>{it.ops.map(o => <th key={o} className="px-2">{o}</th>)}</tr></thead>
                      <tbody>{it.linhas.map((l, i) => (
                        <tr key={l} className="border-b border-brand-line"><td className="py-1 pr-2">{l}</td>{it.ops.map(o => <td key={o} className="px-2"><Caixa on={d[CELULA(it.k, i)] === o} /></td>)}</tr>))}</tbody></table>
                  </div>
                )
            }
          })}
        </section>
      ))}
    </div>
  )
}
