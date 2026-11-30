'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, Printer } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { msgErro, ok } from '@/lib/db'
import {
  Consulta, Exame, ItemProtocolo, Paciente, Protocolo, Queixa, Resultado, ResultadoComData,
  ROTULO_RESULTADO, ROTULO_STATUS_QUEIXA, ROTULO_TIPO,
} from '@/lib/tipos'
import { fmtData, hoje, idade, posicaoValor } from '@/lib/util'
import { Carregando, Erro } from '@/components/Ui'
import GraficoParametro, { agrupar } from '@/components/GraficoParametro'
import { emOrdem } from '@/lib/ordem'

type ProtComItens = Protocolo & { itens_protocolo: ItemProtocolo[] }
type ExameComRes = Exame & { resultados_exame: Resultado[] }

const TEXTO_POSICAO = { abaixo: 'Abaixo', acima: 'Acima', dentro: 'Dentro da faixa', sem_referencia: '—' }

export default function Relatorio() {
  const { id } = useParams<{ id: string }>()
  const [p, setP] = useState<Paciente | null>(null)
  const [queixas, setQueixas] = useState<Queixa[]>([])
  const [protocolos, setProtocolos] = useState<ProtComItens[]>([])
  const [exames, setExames] = useState<ExameComRes[]>([])
  const [consultas, setConsultas] = useState<Consulta[]>([])
  const [erro, setErro] = useState<string | null>(null)
  const [pronto, setPronto] = useState(false)

  const [mostra, setMostra] = useState({ queixas: true, protocolo: true, historico: false, exames: true, graficos: true, consultas: true })
  const [selecionados, setSelecionados] = useState<string[] | null>(null)
  const [recomendacoes, setRecomendacoes] = useState('')
  const [profissional, setProfissional] = useState('')

  useEffect(() => {
    try { setProfissional(localStorage.getItem('sed_profissional') ?? '') } catch { /* sem armazenamento */ }
    ;(async () => {
      try {
        const [pa, q, pr, ex, co] = await Promise.all([
          ok<Paciente>(supabase.from('pacientes').select('*').eq('id', id).single()),
          ok<Queixa[]>(supabase.from('queixas').select('*').eq('paciente_id', id)),
          ok<ProtComItens[]>(supabase.from('protocolos').select('*, itens_protocolo(*)').eq('paciente_id', id).order('inicio', { ascending: false })),
          ok<ExameComRes[]>(supabase.from('exames').select('*, resultados_exame(*)').eq('paciente_id', id).order('data_coleta', { ascending: false })),
          ok<Consulta[]>(supabase.from('consultas').select('*').eq('paciente_id', id).order('data', { ascending: false }).limit(3)),
        ])
        setP(pa); setQueixas(q); setProtocolos(pr); setExames(ex); setConsultas(co); setPronto(true)
      } catch (e) { setErro(msgErro(e)) }
    })()
  }, [id])

  const series = useMemo(() => agrupar(exames.flatMap(e => e.resultados_exame.map(r => ({ ...r, exames: { data_coleta: e.data_coleta, nome: e.nome } })) as ResultadoComData[])), [exames])
  const comEvolucao = Object.keys(series).filter(n => series[n].length > 1).sort()
  const graficos = selecionados ?? comEvolucao.slice(0, 4)

  if (erro) return <div className="space-y-3"><Erro msg={erro} /><Link href={`/pacientes/${id}`} className="btn-secondary">Voltar</Link></div>
  if (!pronto || !p) return <Carregando />

  const persistem = queixas.filter(q => q.status === 'persiste')
  const melhoraram = queixas.filter(q => q.status !== 'persiste')
  const ativos = protocolos.filter(x => x.status === 'ativo')
  const anteriores = protocolos.filter(x => x.status !== 'ativo')
  const alterna = (k: keyof typeof mostra) => setMostra({ ...mostra, [k]: !mostra[k] })

  return (
    <div className="space-y-4">
      <div className="no-print space-y-3">
        <Link href={`/pacientes/${id}`} className="btn-ghost -ml-3"><ArrowLeft className="w-5 h-5" aria-hidden /> Voltar para a ficha</Link>
        <div className="card space-y-3">
          <h1 className="h-section">Montar o PDF para o paciente</h1>
          <p className="text-ink-soft">Escolha o que entra no relatório. Depois toque em &quot;Imprimir / salvar PDF&quot; e, na janela que abrir, escolha &quot;Salvar como PDF&quot;.</p>
          <div className="grid sm:grid-cols-2 gap-2">
            {([['queixas', 'Queixas que persistem'], ['protocolo', 'Protocolo atual (medicação e suplementação)'], ['historico', 'Histórico de protocolos anteriores'],
              ['exames', 'Exames recentes'], ['graficos', 'Gráficos de evolução'], ['consultas', 'Últimas consultas']] as const).map(([k, rot]) => (
              <label key={k} className="flex items-center gap-3 min-h-[44px]">
                <input type="checkbox" className="w-5 h-5 accent-brand" checked={mostra[k]} onChange={() => alterna(k)} /> <span>{rot}</span>
              </label>
            ))}
          </div>
          {mostra.graficos && comEvolucao.length > 0 && (
            <fieldset className="space-y-1">
              <legend className="label">Parâmetros nos gráficos</legend>
              <div className="flex flex-wrap gap-x-5 gap-y-1">
                {comEvolucao.map(n => (
                  <label key={n} className="flex items-center gap-2 min-h-[36px]">
                    <input type="checkbox" className="w-5 h-5 accent-brand" checked={graficos.includes(n)}
                      onChange={() => setSelecionados(graficos.includes(n) ? graficos.filter(x => x !== n) : [...graficos, n])} /> {n}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <label className="block"><span className="label">Recomendações para o paciente (aparecem no final)</span>
            <textarea className="input min-h-[96px]" value={recomendacoes} onChange={e => setRecomendacoes(e.target.value)} /></label>
          <label className="block"><span className="label">Nome do profissional (aparece no rodapé)</span>
            <input className="input" value={profissional} onChange={e => { setProfissional(e.target.value); try { localStorage.setItem('sed_profissional', e.target.value) } catch { /* ignora */ } }} /></label>
          <button className="btn-primary" onClick={() => window.print()}><Printer className="w-5 h-5" aria-hidden /> Imprimir / salvar PDF</button>
        </div>
      </div>

      <article className="print-page card space-y-5 !p-6 sm:!p-8">
        <header className="border-b-2 border-brand pb-3">
          <p className="text-brand font-bold tracking-wide uppercase text-sm">Saúde em Dia · Relatório de acompanhamento</p>
          <h1 className="text-3xl font-bold mt-1">{p.nome}</h1>
          <p className="text-ink-soft">{[idade(p.data_nascimento), `Emitido em ${fmtData(hoje())}`].filter(Boolean).join(' · ')}</p>
        </header>

        {mostra.queixas && (
          <section className="avoid-break space-y-2">
            <h2 className="h-section">Queixas que ainda persistem</h2>
            {persistem.length === 0 ? <p>Nenhuma queixa persistindo no momento.</p> : (
              <ul className="list-disc pl-6">{persistem.map(q => <li key={q.id}><b>{q.descricao}</b>{q.inicio ? ` — desde ${fmtData(q.inicio)}` : ''}{q.intensidade !== null ? `, intensidade ${q.intensidade}/10` : ''}</li>)}</ul>
            )}
            {melhoraram.length > 0 && (
              <p className="text-ink-soft">Já melhoraram ou foram resolvidas: {melhoraram.map(q => `${q.descricao} (${ROTULO_STATUS_QUEIXA[q.status].toLowerCase()})`).join('; ')}.</p>
            )}
          </section>
        )}

        {mostra.protocolo && (
          <section className="space-y-3">
            <h2 className="h-section">Protocolo atual</h2>
            {ativos.length === 0 ? <p>Nenhum protocolo ativo.</p> : ativos.map(pr => (
              <div key={pr.id} className="avoid-break space-y-1">
                <p className="font-bold">{pr.nome} <span className="font-normal text-ink-soft">· início {fmtData(pr.inicio)}{pr.objetivo ? ` · objetivo: ${pr.objetivo}` : ''}</span></p>
                <table className="w-full text-left">
                  <thead><tr className="border-b border-brand-line text-sm text-ink-soft"><th className="py-1 pr-2">Item</th><th className="pr-2">Tipo</th><th className="pr-2">Dose</th><th>Frequência</th></tr></thead>
                  <tbody>
                    {emOrdem(pr.itens_protocolo).filter(i => i.status !== 'encerrado' && i.status !== 'suspenso').map(i => (
                      <tr key={i.id} className="border-b border-brand-line/60"><td className="py-1 pr-2 font-semibold">{i.nome}</td><td className="pr-2">{ROTULO_TIPO[i.tipo]}</td><td className="pr-2">{i.dose ?? '—'}</td><td>{i.frequencia ?? '—'}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </section>
        )}

        {mostra.historico && anteriores.length > 0 && (
          <section className="avoid-break space-y-2">
            <h2 className="h-section">Protocolos anteriores</h2>
            <ul className="space-y-1">{anteriores.map(pr => (
              <li key={pr.id}><b>{pr.nome}</b> ({fmtData(pr.inicio)} a {fmtData(pr.fim)}) — {ROTULO_RESULTADO[pr.resultado]}{pr.observacoes ? `. ${pr.observacoes}` : ''}</li>
            ))}</ul>
          </section>
        )}

        {mostra.exames && (
          <section className="space-y-3">
            <h2 className="h-section">Exames recentes</h2>
            {exames.length === 0 ? <p>Nenhum exame registrado.</p> : exames.slice(0, 3).map(ex => (
              <div key={ex.id} className="avoid-break space-y-1">
                <p className="font-bold">{ex.nome} <span className="font-normal text-ink-soft">· {fmtData(ex.data_coleta)}</span></p>
                <table className="w-full text-left">
                  <thead><tr className="border-b border-brand-line text-sm text-ink-soft"><th className="py-1 pr-2">Parâmetro</th><th className="pr-2">Valor</th><th className="pr-2">Referência</th><th>Situação</th></tr></thead>
                  <tbody>{ex.resultados_exame.map(r => (
                    <tr key={r.id} className="border-b border-brand-line/60">
                      <td className="py-1 pr-2 font-semibold">{r.parametro}</td><td className="pr-2">{r.valor ?? r.valor_texto ?? '—'} {r.unidade ?? ''}</td>
                      <td className="pr-2">{r.ref_min !== null || r.ref_max !== null ? `${r.ref_min ?? ''} – ${r.ref_max ?? ''}` : '—'}</td>
                      <td className="font-semibold">{TEXTO_POSICAO[posicaoValor(r.valor, r.ref_min, r.ref_max)]}</td>
                    </tr>))}</tbody>
                </table>
              </div>
            ))}
          </section>
        )}

        {mostra.graficos && graficos.length > 0 && (
          <section className="space-y-4">
            <h2 className="h-section">Evolução dos exames</h2>
            {graficos.filter(n => series[n]).map(n => <GraficoParametro key={n} parametro={n} pontos={series[n]} altura={200} />)}
          </section>
        )}

        {mostra.consultas && consultas.length > 0 && (
          <section className="space-y-3">
            <h2 className="h-section">Últimas consultas</h2>
            {consultas.map(c => (
              <div key={c.id} className="avoid-break space-y-1">
                <p className="font-bold">{fmtData(c.data)}</p>
                {([['o_que_mudou', 'O que mudou'], ['o_que_funcionou', 'O que funcionou'], ['o_que_deu_errado', 'O que ainda não funcionou'], ['proximos_passos', 'Próximos passos']] as const)
                  .filter(([k]) => c[k]).map(([k, rot]) => <p key={k}><b>{rot}: </b>{c[k]}</p>)}
              </div>
            ))}
          </section>
        )}

        {recomendacoes.trim() && (
          <section className="avoid-break space-y-1"><h2 className="h-section">Recomendações</h2><p className="whitespace-pre-wrap">{recomendacoes}</p></section>
        )}

        <footer className="border-t border-brand-line pt-3 text-ink-soft text-sm">
          {profissional ? <p className="font-semibold text-ink">{profissional}</p> : null}
          <p>Documento gerado em {fmtData(hoje())}. Este relatório não substitui a avaliação de um profissional de saúde.</p>
        </footer>
      </article>
    </div>
  )
}
