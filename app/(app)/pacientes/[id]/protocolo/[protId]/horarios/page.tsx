'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, Check, Plus, Printer } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { msgErro, ok } from '@/lib/db'
import { ItemProtocolo, Paciente, Protocolo, ROTULO_TIPO } from '@/lib/tipos'
import { assinatura, Horarios, organizar, Rotina, ROTINA_VAZIA, temBiotina } from '@/lib/agenda'
import { fmtData, hoje, vazioParaNulo } from '@/lib/util'
import { Campo, Carregando, Erro } from '@/components/Ui'
import ItemHorarios from '@/components/horarios/ItemHorarios'
import Folha from '@/components/horarios/Folha'

type ProtComItens = Protocolo & { itens_protocolo: ItemProtocolo[] }
const SEM: Horarios = { tomadas: [], regras: [] }
const novoVazio = { tipo: 'suplemento', nome: '', dose: '', orientacoes: '' }

export default function HorariosDoProtocolo() {
  const { id, protId } = useParams<{ id: string; protId: string }>()
  const [p, setP] = useState<Paciente | null>(null)
  const [prot, setProt] = useState<ProtComItens | null>(null)
  const [rotina, setRotina] = useState<Rotina>(ROTINA_VAZIA)
  const [config, setConfig] = useState<Record<string, Horarios>>({})
  const [sujo, setSujo] = useState(false)
  const [conferido, setConferido] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [novo, setNovo] = useState(novoVazio)

  const carregar = useCallback(async () => {
    const [pa, pr] = await Promise.all([
      ok<Paciente>(supabase.from('pacientes').select('*').eq('id', id).single()),
      ok<ProtComItens>(supabase.from('protocolos').select('*, itens_protocolo(*)').eq('id', protId).single()),
    ])
    setP(pa); setProt(pr)
    return pr
  }, [id, protId])

  useEffect(() => {
    carregar().then(pr => {
      setRotina(pr.agenda?.rotina ?? ROTINA_VAZIA)
      setConfig(Object.fromEntries(pr.itens_protocolo.map(i => [i.id, i.horarios ?? SEM])))
    }).catch(e => setErro(msgErro(e)))
  }, [carregar])

  // Avisa antes de sair com alterações não salvas.
  useEffect(() => {
    if (!sujo) return
    const avisar = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', avisar)
    return () => window.removeEventListener('beforeunload', avisar)
  }, [sujo])

  if (!p || !prot) return erro ? <div className="space-y-3"><Erro msg={erro} /><Link href={`/pacientes/${id}`} className="btn-secondary">Voltar</Link></div> : <Carregando />

  const ativos = prot.itens_protocolo.filter(i => i.status === 'ativo' || i.status === 'ajustado').sort((a, b) => a.nome.localeCompare(b.nome))
  const itens = ativos.map(i => ({ id: i.id, nome: i.nome, dose: i.dose, orientacoes: i.orientacoes, horarios: config[i.id] ?? SEM }))
  const { linhas, problemas } = organizar(rotina, itens)
  const atual = assinatura(rotina, itens)
  const aprovada = !sujo && prot.agenda?.aprovada?.assinatura === atual ? prot.agenda.aprovada : null
  const biotina = itens.filter(temBiotina).map(i => i.nome)

  const alterar = () => { setSujo(true); setConferido(false) }
  const mudarRotina = (k: keyof Rotina, v: string) => { setRotina(r => ({ ...r, [k]: v })); alterar() }

  async function rodar(fn: () => Promise<void>) {
    setOcupado(true); setErro(null)
    try { await fn() } catch (e) { setErro(msgErro(e)) } finally { setOcupado(false) }
  }
  async function gravar(aprovar: boolean) {
    for (const i of ativos) await ok(supabase.from('itens_protocolo').update({ horarios: config[i.id] ?? SEM }).eq('id', i.id).select())
    const agenda = {
      rotina,
      aprovada: aprovar ? { em: hoje(), assinatura: atual, linhas, biotina } : prot!.agenda?.aprovada ?? null,
    }
    await ok(supabase.from('protocolos').update({ agenda }).eq('id', protId).select())
    await carregar(); setSujo(false)
  }
  async function adicionar(e: React.FormEvent) {
    e.preventDefault()
    await rodar(async () => {
      await ok(supabase.from('itens_protocolo').insert({
        protocolo_id: protId, tipo: novo.tipo, nome: novo.nome.trim(), dose: vazioParaNulo(novo.dose), orientacoes: vazioParaNulo(novo.orientacoes),
      }).select())
      setNovo(novoVazio); setConferido(false); await carregar()
    })
  }

  return (
    <div className="space-y-4">
      <div className="no-print space-y-4">
        <Link href={`/pacientes/${id}`} className="btn-ghost -ml-3"><ArrowLeft className="w-5 h-5" aria-hidden /> Voltar para a ficha</Link>
        <h1 className="text-2xl font-bold">Horários — {p.nome}</h1>
        <p className="text-ink-soft">{prot.nome}</p>

        <section className="card space-y-3">
          <h2 className="h-section">1. Rotina</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {([['acordar', 'Acorda'], ['cafe', 'Café da manhã'], ['almoco', 'Almoço'], ['jantar', 'Jantar'], ['dormir', 'Dorme']] as const).map(([k, r]) => (
              <Campo key={k} rotulo={r}><input className="input" type="time" value={rotina[k]} onChange={e => mudarRotina(k, e.target.value)} /></Campo>
            ))}
          </div>
          <p className="text-sm text-ink-soft">Deixe em branco a refeição que a pessoa não faz.</p>
          {([['obs_cafe', 'Alimentação no café da manhã'], ['obs_almoco', 'Alimentação no almoço'], ['obs_jantar', 'Alimentação no jantar']] as const).map(([k, r]) => (
            <Campo key={k} rotulo={r}><textarea className="input min-h-[60px]" value={rotina[k] ?? ''} onChange={e => mudarRotina(k, e.target.value)} /></Campo>
          ))}
        </section>

        <section className="space-y-3">
          <h2 className="h-section">2. Itens, horários e regras</h2>
          <form onSubmit={adicionar} className="card space-y-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <Campo rotulo="Nome do item" className="col-span-2 sm:col-span-1"><input className="input" required value={novo.nome} onChange={e => setNovo({ ...novo, nome: e.target.value })} /></Campo>
              <Campo rotulo="Dose"><input className="input" value={novo.dose} onChange={e => setNovo({ ...novo, dose: e.target.value })} /></Campo>
              <Campo rotulo="Tipo"><select className="input" value={novo.tipo} onChange={e => setNovo({ ...novo, tipo: e.target.value })}>{Object.entries(ROTULO_TIPO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Campo>
              <Campo rotulo="Orientação" className="col-span-2 sm:col-span-1"><input className="input" value={novo.orientacoes} onChange={e => setNovo({ ...novo, orientacoes: e.target.value })} /></Campo>
            </div>
            <button className="btn-secondary" disabled={ocupado}><Plus className="w-5 h-5" aria-hidden /> Adicionar item</button>
          </form>
          <ul className="space-y-3">
            {ativos.map(i => (
              <ItemHorarios key={i.id} nome={i.nome} dose={i.dose} valor={config[i.id] ?? SEM}
                outros={ativos.filter(o => o.id !== i.id)} mudar={h => { setConfig(c => ({ ...c, [i.id]: h })); alterar() }} />
            ))}
          </ul>
        </section>

        <section className="card space-y-3">
          <h2 className="h-section">3. Conferir e aprovar</h2>
          <Erro msg={erro} />
          {problemas.length > 0 && (
            <div role="alert" className="rounded-xl border border-bad/40 bg-red-50 text-bad p-3">
              <p className="font-bold">Resolva antes de aprovar:</p>
              <ul className="list-disc pl-5">{problemas.map(m => <li key={m}>{m}</li>)}</ul>
            </div>
          )}
          <p className="text-ink-soft">O sistema usa somente as regras cadastradas acima. Ele não identifica interações sozinho.</p>
          {aprovada ? (
            <>
              <p className="font-bold text-ok">Aprovado em {fmtData(aprovada.em)}.</p>
              <button className="btn-primary" onClick={() => window.print()}><Printer className="w-5 h-5" aria-hidden /> Imprimir / salvar PDF</button>
            </>
          ) : (
            <>
              <label className="flex items-start gap-3 font-semibold">
                <input type="checkbox" className="w-6 h-6 shrink-0 accent-brand" checked={conferido} onChange={e => setConferido(e.target.checked)} />
                Conferi os horários, as doses e as regras com a receita.
              </label>
              <div className="flex flex-wrap gap-2">
                <button className="btn-primary" disabled={ocupado || !conferido || !itens.length || problemas.length > 0} onClick={() => rodar(() => gravar(true))}><Check className="w-5 h-5" aria-hidden /> Aprovar</button>
                <button className="btn-secondary" disabled={ocupado || !sujo} onClick={() => rodar(() => gravar(false))}>{sujo ? 'Salvar rascunho' : 'Salvo'}</button>
              </div>
            </>
          )}
        </section>
      </div>

      {linhas.length > 0 && itens.length > 0 && (
        <Folha nome={p.nome} data={fmtData(aprovada?.em ?? hoje())} linhas={aprovada?.linhas ?? linhas} biotina={aprovada?.biotina ?? biotina} rascunho={!aprovada} />
      )}
    </div>
  )
}
