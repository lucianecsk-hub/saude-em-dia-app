'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { msgErro, ok } from '@/lib/db'
import { Exame, Resultado, ResultadoComData } from '@/lib/tipos'
import { fmtData, hoje, numeroOuNulo, posicaoValor, vazioParaNulo } from '@/lib/util'
import { Campo, Carregando, Chip, confirmarRemocao, Erro, Vazio } from '@/components/Ui'
import GraficoParametro, { agrupar, simplificar } from '@/components/GraficoParametro'
import LerExame, { Leitura } from '@/components/LerExame'
import TabelaEvolucao from '@/components/TabelaEvolucao'

type ExameComResultados = Exame & { resultados_exame: Resultado[] }
type Linha = { parametro: string; valor: string; unidade: string; ref_min: string; ref_max: string; impresso?: string }
const linhaVazia: Linha = { parametro: '', valor: '', unidade: '', ref_min: '', ref_max: '' }

export function ChipValor({ r }: { r: Resultado }) {
  const pos = posicaoValor(r.valor, r.ref_min, r.ref_max)
  if (pos === 'abaixo') return <Chip tipo="abaixo">Abaixo</Chip>
  if (pos === 'acima') return <Chip tipo="acima">Acima</Chip>
  if (pos === 'dentro') return <Chip tipo="ok">Dentro da faixa</Chip>
  return <span className="text-ink-soft text-sm">Sem referência</span>
}

function AvisoLeitura({ leitura, nomePaciente }: { leitura: Leitura; nomePaciente: string }) {
  const { exame, custo } = leitura
  const primeiro = (n: string) => simplificar(n).split(' ')[0]
  const outroNome = !exame.nome_paciente || primeiro(exame.nome_paciente) !== primeiro(nomePaciente)
  return (
    <div className="space-y-2">
      {outroNome && <Erro msg={`Atenção: o nome no exame é “${exame.nome_paciente || 'não encontrado'}” e esta ficha é de “${nomePaciente}”. Confirme se é a pessoa certa.`} />}
      <p className="rounded-xl border border-warn/30 bg-amber-50 text-warn p-3 font-medium">
        A leitura automática pode errar ou pular linhas. Compare tudo com o exame original.
        {exame.avisos ? ` Observações da leitura: ${exame.avisos}` : ''}
      </p>
      <p className="text-sm text-ink-soft">
        {exame.resultados.length} resultado(s) lido(s) · Nome no exame: {exame.nome_paciente || 'não encontrado'}
        {custo !== null ? ` · Custo estimado: US$ ${custo.toFixed(4)}` : ''}
      </p>
      <button type="button" className="btn-secondary" onClick={leitura.abrirOriginal}>Abrir o exame original</button>
    </div>
  )
}

export default function Exames({ pacienteId, nomePaciente }: { pacienteId: string; nomePaciente: string }) {
  const [exames, setExames] = useState<ExameComResultados[] | null>(null)
  const [todos, setTodos] = useState<ResultadoComData[]>([])
  const [erro, setErro] = useState<string | null>(null)
  const [aberto, setAberto] = useState(false)
  const [f, setF] = useState({ nome: '', data_coleta: hoje(), laboratorio: '', observacoes: '' })
  const [linhas, setLinhas] = useState<Linha[]>([{ ...linhaVazia }])
  const [salvando, setSalvando] = useState(false)
  const [leitura, setLeitura] = useState<Leitura | null>(null)
  const [conferido, setConferido] = useState(false)
  const [visao, setVisao] = useState<'graficos' | 'tabela'>('graficos')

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

  function setLinha(i: number, campo: keyof Linha, v: string) {
    setLinhas(linhas.map((l, j) => (j === i ? { ...l, [campo]: v } : l)))
  }

  function limpar() {
    setF({ nome: '', data_coleta: hoje(), laboratorio: '', observacoes: '' }); setLinhas([{ ...linhaVazia }])
    setLeitura(null); setConferido(false); setAberto(false)
  }

  // Preenche o formulário com o que foi lido. Nada é salvo antes da conferência.
  function preencher(l: Leitura) {
    const x = l.exame
    setF({
      nome: x.nome_exame, laboratorio: x.laboratorio, observacoes: '',
      data_coleta: /^\d{4}-\d{2}-\d{2}$/.test(x.data_coleta) ? x.data_coleta : '',
    })
    setLinhas(x.resultados.map(r => ({
      parametro: r.parametro, valor: r.valor, unidade: r.unidade, ref_min: r.ref_min, ref_max: r.ref_max,
      impresso: `No exame: ${r.valor_no_exame || '(vazio)'}${r.referencia_no_exame ? ` · Referência: ${r.referencia_no_exame}` : ''}`,
    })))
    setLeitura(l); setConferido(false); setAberto(true); setErro(null)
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
      if (leitura) await ok(supabase.from('anexos').update({ exame_id: novo.id }).eq('id', leitura.anexoId).select())
      limpar()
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
      {!aberto && <LerExame pacienteId={pacienteId} aoLer={preencher} />}
      {!aberto ? <button className="btn-secondary" onClick={() => setAberto(true)}><Plus className="w-5 h-5" aria-hidden /> Digitar um exame</button> : (
        <form onSubmit={salvar} className="card space-y-3">
          <h2 className="h-section">{leitura ? 'Confira antes de salvar' : 'Novo exame'}</h2>
          {leitura && <AvisoLeitura leitura={leitura} nomePaciente={nomePaciente} />}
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
              {l.impresso && <p className="col-span-2 sm:col-span-5 text-sm text-ink-soft">{l.impresso}</p>}
            </div>
          ))}
          <button type="button" className="btn-secondary" onClick={() => setLinhas([...linhas, { ...linhaVazia }])}><Plus className="w-5 h-5" aria-hidden /> Adicionar parâmetro</button>
          <Campo rotulo="Observações"><textarea className="input min-h-[72px]" value={f.observacoes} onChange={e => setF({ ...f, observacoes: e.target.value })} /></Campo>
          {leitura && (
            <label className="flex items-start gap-3 font-semibold">
              <input type="checkbox" className="w-6 h-6 shrink-0" required checked={conferido} onChange={e => setConferido(e.target.checked)} />
              Conferi o nome, a data e os valores com o exame original.
            </label>
          )}
          <div className="flex gap-2">
            <button className="btn-primary" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar exame'}</button>
            <button type="button" className="btn-ghost" onClick={limpar}>Cancelar</button>
          </div>
        </form>
      )}

      {nomes.length > 0 && (
        <section className="space-y-3">
          <h2 className="h-section">Evolução dos exames</h2>
          <div className="flex gap-2">
            {([['graficos', 'Gráficos'], ['tabela', 'Tabela por data']] as const).map(([id, rotulo]) => (
              <button key={id} type="button" aria-pressed={visao === id} className={visao === id ? 'btn-primary' : 'btn-secondary'} onClick={() => setVisao(id)}>{rotulo}</button>
            ))}
          </div>
          {visao === 'tabela' ? <TabelaEvolucao series={series} /> : (
            <div className="grid lg:grid-cols-2 gap-3">
              {nomes.map(n => <div key={n} className="card"><GraficoParametro parametro={n} pontos={series[n]} altura={200} /></div>)}
            </div>
          )}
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
