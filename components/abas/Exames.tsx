'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { msgErro, ok } from '@/lib/db'
import { Exame, Resultado, ResultadoComData } from '@/lib/tipos'
import { fmtData, hoje, numeroOuNulo, posicaoValor, vazioParaNulo } from '@/lib/util'
import { Campo, Carregando, Chip, confirmarRemocao, Erro, Vazio } from '@/components/Ui'
import GraficoParametro, { agrupar } from '@/components/GraficoParametro'

type ExameComResultados = Exame & { resultados_exame: Resultado[] }
type Linha = { parametro: string; valor: string; unidade: string; ref_min: string; ref_max: string }
const linhaVazia: Linha = { parametro: '', valor: '', unidade: '', ref_min: '', ref_max: '' }

export function ChipValor({ r }: { r: Resultado }) {
  const pos = posicaoValor(r.valor, r.ref_min, r.ref_max)
  if (pos === 'abaixo') return <Chip tipo="abaixo">Abaixo</Chip>
  if (pos === 'acima') return <Chip tipo="acima">Acima</Chip>
  if (pos === 'dentro') return <Chip tipo="ok">Dentro da faixa</Chip>
  return <span className="text-ink-soft text-sm">Sem referência</span>
}

export default function Exames({ pacienteId }: { pacienteId: string }) {
  const [exames, setExames] = useState<ExameComResultados[] | null>(null)
  const [todos, setTodos] = useState<ResultadoComData[]>([])
  const [erro, setErro] = useState<string | null>(null)
  const [aberto, setAberto] = useState(false)
  const [f, setF] = useState({ nome: '', data_coleta: hoje(), laboratorio: '', observacoes: '' })
  const [linhas, setLinhas] = useState<Linha[]>([{ ...linhaVazia }])
  const [salvando, setSalvando] = useState(false)
  const [param, setParam] = useState('')

  const carregar = useCallback(async () => {
    try {
      const ex = await ok<ExameComResultados[]>(
        supabase.from('exames').select('*, resultados_exame(*)').eq('paciente_id', pacienteId).order('data_coleta', { ascending: false }))
      setExames(ex)
      setTodos(ex.flatMap(e => e.resultados_exame.map(r => ({ ...r, exames: { data_coleta: e.data_coleta, nome: e.nome } }))))
    } catch (e) { setErro(msgErro(e)) }
  }, [pacienteId])
  useEffect(() => { carregar() }, [carregar])

  const series = useMemo(() => agrupar(todos), [todos])
  const nomes = Object.keys(series).sort()
  const escolhido = nomes.includes(param) ? param : (nomes.find(n => series[n].length > 1) ?? nomes[0] ?? '')

  function setLinha(i: number, campo: keyof Linha, v: string) {
    setLinhas(linhas.map((l, j) => (j === i ? { ...l, [campo]: v } : l)))
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault(); setErro(null); setSalvando(true)
    try {
      const novo = await ok<Exame>(supabase.from('exames').insert({
        paciente_id: pacienteId, nome: f.nome.trim(), data_coleta: f.data_coleta,
        laboratorio: vazioParaNulo(f.laboratorio), observacoes: vazioParaNulo(f.observacoes),
      }).select().single())
      const itens = linhas.filter(l => l.parametro.trim() !== '').map(l => {
        const num = numeroOuNulo(l.valor)
        return {
          exame_id: novo.id, parametro: l.parametro.trim(), valor: num,
          valor_texto: num === null ? vazioParaNulo(l.valor) : null, unidade: vazioParaNulo(l.unidade),
          ref_min: numeroOuNulo(l.ref_min), ref_max: numeroOuNulo(l.ref_max),
        }
      })
      if (itens.length) await ok(supabase.from('resultados_exame').insert(itens).select())
      setF({ nome: '', data_coleta: hoje(), laboratorio: '', observacoes: '' }); setLinhas([{ ...linhaVazia }]); setAberto(false)
      await carregar()
    } catch (e) { setErro(msgErro(e)) } finally { setSalvando(false) }
  }

  async function remover(ex: Exame) {
    if (!confirmarRemocao(`o exame "${ex.nome}" de ${fmtData(ex.data_coleta)} e seus resultados`)) return
    try {
      await ok(supabase.from('resultados_exame').delete().eq('exame_id', ex.id).select())
      await ok(supabase.from('exames').delete().eq('id', ex.id).select())
      await carregar()
    } catch (e) { setErro(msgErro(e)) }
  }

  return (
    <div className="space-y-4">
      <Erro msg={erro} />
      {!aberto ? <button className="btn-primary" onClick={() => setAberto(true)}><Plus className="w-5 h-5" aria-hidden /> Novo exame</button> : (
        <form onSubmit={salvar} className="card space-y-3">
          <h2 className="h-section">Novo exame</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <Campo rotulo="Nome do exame"><input className="input" required placeholder="Ex.: Hemograma" value={f.nome} onChange={e => setF({ ...f, nome: e.target.value })} /></Campo>
            <Campo rotulo="Data da coleta"><input className="input" type="date" required value={f.data_coleta} onChange={e => setF({ ...f, data_coleta: e.target.value })} /></Campo>
            <Campo rotulo="Laboratório"><input className="input" value={f.laboratorio} onChange={e => setF({ ...f, laboratorio: e.target.value })} /></Campo>
          </div>
          <p className="font-bold">Resultados</p>
          {linhas.map((l, i) => (
            <div key={i} className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 rounded-xl bg-brand-light/50">
              <Campo rotulo="Parâmetro" className="col-span-2 sm:col-span-1"><input className="input" placeholder="Ex.: Ferritina" value={l.parametro} onChange={e => setLinha(i, 'parametro', e.target.value)} /></Campo>
              <Campo rotulo="Valor"><input className="input" inputMode="decimal" value={l.valor} onChange={e => setLinha(i, 'valor', e.target.value)} /></Campo>
              <Campo rotulo="Unidade"><input className="input" placeholder="ng/mL" value={l.unidade} onChange={e => setLinha(i, 'unidade', e.target.value)} /></Campo>
              <Campo rotulo="Ref. mínima"><input className="input" inputMode="decimal" value={l.ref_min} onChange={e => setLinha(i, 'ref_min', e.target.value)} /></Campo>
              <Campo rotulo="Ref. máxima"><input className="input" inputMode="decimal" value={l.ref_max} onChange={e => setLinha(i, 'ref_max', e.target.value)} /></Campo>
            </div>
          ))}
          <button type="button" className="btn-secondary" onClick={() => setLinhas([...linhas, { ...linhaVazia }])}><Plus className="w-5 h-5" aria-hidden /> Adicionar parâmetro</button>
          <Campo rotulo="Observações"><textarea className="input min-h-[72px]" value={f.observacoes} onChange={e => setF({ ...f, observacoes: e.target.value })} /></Campo>
          <div className="flex gap-2">
            <button className="btn-primary" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar exame'}</button>
            <button type="button" className="btn-ghost" onClick={() => setAberto(false)}>Cancelar</button>
          </div>
        </form>
      )}

      {nomes.length > 0 && (
        <section className="card space-y-3">
          <h2 className="h-section">Evolução de um parâmetro</h2>
          <select aria-label="Escolher parâmetro" className="input !w-auto" value={escolhido} onChange={e => setParam(e.target.value)}>
            {nomes.map(n => <option key={n} value={n}>{n} ({series[n].length} {series[n].length === 1 ? 'medição' : 'medições'})</option>)}
          </select>
          {series[escolhido].length < 2 && <p className="text-ink-soft">Com mais uma medição, o gráfico mostra a linha de evolução.</p>}
          <GraficoParametro parametro={escolhido} pontos={series[escolhido]} />
        </section>
      )}

      {exames === null ? <Carregando /> : exames.length === 0 ? <Vazio texto="Nenhum exame registrado." /> : (
        <ul className="space-y-3">
          {exames.map(ex => (
            <li key={ex.id} className="card space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-lg">{ex.nome}</h3>
                  <p className="text-sm text-ink-soft">{fmtData(ex.data_coleta)}{ex.laboratorio ? ` · ${ex.laboratorio}` : ''}</p>
                </div>
                <button className="btn-danger" onClick={() => remover(ex)}><Trash2 className="w-5 h-5" aria-hidden /> Remover</button>
              </div>
              {ex.resultados_exame.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead><tr className="text-sm text-ink-soft border-b border-brand-line">
                      <th className="py-2 pr-3">Parâmetro</th><th className="pr-3">Valor</th><th className="pr-3">Referência</th><th>Situação</th>
                    </tr></thead>
                    <tbody>
                      {ex.resultados_exame.map(r => (
                        <tr key={r.id} className="border-b border-brand-line/60">
                          <td className="py-2 pr-3 font-semibold">{r.parametro}</td>
                          <td className="pr-3">{r.valor ?? r.valor_texto ?? '—'} {r.unidade ?? ''}</td>
                          <td className="pr-3 text-ink-soft">{r.ref_min !== null || r.ref_max !== null ? `${r.ref_min ?? ''} – ${r.ref_max ?? ''}` : '—'}</td>
                          <td><ChipValor r={r} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {ex.observacoes && <p className="whitespace-pre-wrap">{ex.observacoes}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
