'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Clock, Plus, Printer, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { msgErro, ok } from '@/lib/db'
import {
  ItemProtocolo, Protocolo, ROTULO_RESULTADO, ROTULO_STATUS_ITEM, ROTULO_STATUS_PROTOCOLO, ROTULO_TIPO,
} from '@/lib/tipos'
import { fmtData, hoje, vazioParaNulo } from '@/lib/util'
import { Campo, Carregando, Chip, confirmarRemocao, Erro, tipoResultado, Vazio } from '@/components/Ui'

type ProtComItens = Protocolo & { itens_protocolo: ItemProtocolo[] }
const itemVazio = { tipo: 'suplemento', nome: '', dose: '', frequencia: '', horario: '', duracao: '', orientacoes: '', inicio: '' }

function Opcoes({ rotulos }: { rotulos: Record<string, string> }) {
  return <>{Object.entries(rotulos).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</>
}

function Cartao({ p, pacienteId, recarregar, setErro }: { p: ProtComItens; pacienteId: string; recarregar: () => Promise<void>; setErro: (m: string | null) => void }) {
  const [item, setItem] = useState(itemVazio)
  const [obs, setObs] = useState(p.observacoes ?? '')

  const rodar = async (fn: () => Promise<unknown>) => { try { setErro(null); await fn(); await recarregar() } catch (e) { setErro(msgErro(e)) } }
  const atualizarProt = (campos: Partial<Protocolo>) => rodar(() => ok(supabase.from('protocolos').update(campos).eq('id', p.id).select()))
  const atualizarItem = (id: string, campos: Partial<ItemProtocolo>) => rodar(() => ok(supabase.from('itens_protocolo').update(campos).eq('id', id).select()))

  async function addItem(e: React.FormEvent) {
    e.preventDefault()
    await rodar(async () => {
      await ok(supabase.from('itens_protocolo').insert({
        protocolo_id: p.id, tipo: item.tipo, nome: item.nome.trim(), dose: vazioParaNulo(item.dose),
        frequencia: vazioParaNulo(item.frequencia), horario: vazioParaNulo(item.horario),
        duracao: vazioParaNulo(item.duracao), orientacoes: vazioParaNulo(item.orientacoes), inicio: vazioParaNulo(item.inicio),
      }).select())
      setItem(itemVazio)
    })
  }
  const removerItem = (i: ItemProtocolo) => confirmarRemocao(`"${i.nome}"`) && rodar(() => ok(supabase.from('itens_protocolo').delete().eq('id', i.id).select()))

  return (
    <li className="card space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-bold text-lg">{p.nome}</h3>
          <p className="text-sm text-ink-soft">Atendimento em {fmtData(p.data_atendimento)} · Tratamento de {fmtData(p.inicio)} até {p.fim ? fmtData(p.fim) : 'agora'}{p.objetivo ? ` · Objetivo: ${p.objetivo}` : ''}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Chip tipo={p.status === 'ativo' ? 'ok' : 'neutro'}>{ROTULO_STATUS_PROTOCOLO[p.status]}</Chip>
          <Chip tipo={tipoResultado(p.resultado)}>{ROTULO_RESULTADO[p.resultado]}</Chip>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href={`/pacientes/${pacienteId}/protocolo/${p.id}/horarios`} className="btn-primary"><Clock className="w-5 h-5" aria-hidden /> Organizar horários</Link>
        <Link href={`/pacientes/${pacienteId}/protocolo/${p.id}`} className="btn-secondary"><Printer className="w-5 h-5" aria-hidden /> Imprimir protocolo</Link>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <Campo rotulo="Data do atendimento">
          <input className="input" type="date" defaultValue={p.data_atendimento} onBlur={e => e.target.value && e.target.value !== p.data_atendimento && atualizarProt({ data_atendimento: e.target.value })} />
        </Campo>
        <Campo rotulo="Início do tratamento">
          <input className="input" type="date" defaultValue={p.inicio ?? ''} onBlur={e => (e.target.value || null) !== p.inicio && atualizarProt({ inicio: e.target.value || null })} />
        </Campo>
        <Campo rotulo="Situação do protocolo">
          <select className="input" value={p.status} onChange={e => atualizarProt({ status: e.target.value as Protocolo['status'], fim: e.target.value === 'encerrado' ? (p.fim ?? hoje()) : p.fim })}>
            <Opcoes rotulos={ROTULO_STATUS_PROTOCOLO} />
          </select>
        </Campo>
        <Campo rotulo="Resultado">
          <select className="input" value={p.resultado} onChange={e => atualizarProt({ resultado: e.target.value as Protocolo['resultado'] })}>
            <Opcoes rotulos={{ em_andamento: 'Em andamento', funcionou: 'Funcionou', parcial: 'Funcionou em parte', nao_funcionou: 'Não funcionou' }} />
          </select>
        </Campo>
      </div>
      <Campo rotulo="O que funcionou, o que deu errado, o que mudou">
        <textarea className="input min-h-[80px]" value={obs} onChange={e => setObs(e.target.value)}
          onBlur={() => obs !== (p.observacoes ?? '') && atualizarProt({ observacoes: vazioParaNulo(obs) })} />
      </Campo>

      <div>
        <p className="font-bold mb-2">Medicação e suplementação</p>
        {p.itens_protocolo.length === 0 ? <Vazio texto="Nenhum item neste protocolo." /> : (
          <ul className="space-y-2">
            {p.itens_protocolo.map(i => (
              <li key={i.id} className="rounded-xl border border-brand-line p-3 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-bold">{i.nome} <span className="text-ink-soft font-normal">({ROTULO_TIPO[i.tipo]})</span></p>
                    <p>{[i.dose, i.frequencia, i.horario, i.duracao && `por ${i.duracao}`].filter(Boolean).join(' · ') || 'Dose não informada'}</p>
                    {i.orientacoes && <p className="text-sm">{i.orientacoes}</p>}
                    <p className="text-sm text-ink-soft">Início {fmtData(i.inicio)}{i.fim ? ` · Fim ${fmtData(i.fim)}` : ''}</p>
                  </div>
                  <Chip tipo={tipoResultado(i.resultado)}>{ROTULO_RESULTADO[i.resultado]}</Chip>
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <select aria-label="Situação do item" className="input !w-auto" value={i.status} onChange={e => atualizarItem(i.id, { status: e.target.value as ItemProtocolo['status'] })}>
                    <Opcoes rotulos={ROTULO_STATUS_ITEM} />
                  </select>
                  <select aria-label="Resultado do item" className="input !w-auto" value={i.resultado} onChange={e => atualizarItem(i.id, { resultado: e.target.value as ItemProtocolo['resultado'] })}>
                    <Opcoes rotulos={{ em_avaliacao: 'Em avaliação', funcionou: 'Funcionou', parcial: 'Funcionou em parte', nao_funcionou: 'Não funcionou' }} />
                  </select>
                  <button className="btn-danger" onClick={() => removerItem(i)}><Trash2 className="w-5 h-5" aria-hidden /> Remover</button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={addItem} className="mt-3 space-y-2 p-3 rounded-xl bg-brand-light/50">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <Campo rotulo="Tipo"><select className="input" value={item.tipo} onChange={e => setItem({ ...item, tipo: e.target.value })}><Opcoes rotulos={ROTULO_TIPO} /></select></Campo>
            <Campo rotulo="Produto recomendado" className="col-span-2 sm:col-span-2"><input className="input" required value={item.nome} onChange={e => setItem({ ...item, nome: e.target.value })} /></Campo>
            <Campo rotulo="Dosagem"><input className="input" placeholder="Ex.: 500 mg" value={item.dose} onChange={e => setItem({ ...item, dose: e.target.value })} /></Campo>
            <Campo rotulo="Frequência"><input className="input" placeholder="Ex.: 1x ao dia" value={item.frequencia} onChange={e => setItem({ ...item, frequencia: e.target.value })} /></Campo>
            <Campo rotulo="Horário"><input className="input" placeholder="Ex.: em jejum, ao acordar" value={item.horario} onChange={e => setItem({ ...item, horario: e.target.value })} /></Campo>
            <Campo rotulo="Tempo de administração"><input className="input" placeholder="Ex.: 60 dias" value={item.duracao} onChange={e => setItem({ ...item, duracao: e.target.value })} /></Campo>
            <Campo rotulo="Orientações" className="col-span-2"><input className="input" placeholder="Ex.: tomar com água, longe do café" value={item.orientacoes} onChange={e => setItem({ ...item, orientacoes: e.target.value })} /></Campo>
          </div>
          <button className="btn-secondary"><Plus className="w-5 h-5" aria-hidden /> Adicionar item</button>
        </form>
      </div>
    </li>
  )
}

export default function Protocolos({ pacienteId }: { pacienteId: string }) {
  const [lista, setLista] = useState<ProtComItens[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [aberto, setAberto] = useState(false)
  const [f, setF] = useState({ nome: '', objetivo: '', inicio: hoje(), data_atendimento: hoje() })

  const carregar = useCallback(async () => {
    try {
      setLista(await ok<ProtComItens[]>(supabase.from('protocolos').select('*, itens_protocolo(*)').eq('paciente_id', pacienteId).order('inicio', { ascending: false, nullsFirst: false })))
    } catch (e) { setErro(msgErro(e)) }
  }, [pacienteId])
  useEffect(() => { carregar() }, [carregar])

  async function criar(e: React.FormEvent) {
    e.preventDefault(); setErro(null)
    try {
      await ok(supabase.from('protocolos').insert({ paciente_id: pacienteId, nome: f.nome.trim(), objetivo: vazioParaNulo(f.objetivo), inicio: vazioParaNulo(f.inicio), data_atendimento: f.data_atendimento || hoje() }).select())
      setAberto(false); setF({ ...f, nome: '', objetivo: '' }); await carregar()
    } catch (e) { setErro(msgErro(e)) }
  }

  return (
    <div className="space-y-4">
      <Erro msg={erro} />
      {!aberto ? <button className="btn-primary" onClick={() => setAberto(true)}><Plus className="w-5 h-5" aria-hidden /> Novo protocolo</button> : (
        <form onSubmit={criar} className="card space-y-3">
          <h2 className="h-section">Novo protocolo</h2>
          <Campo rotulo="Nome"><input className="input" required placeholder="Ex.: Protocolo tireoide – fase 1" value={f.nome} onChange={e => setF({ ...f, nome: e.target.value })} /></Campo>
          <div className="grid sm:grid-cols-2 gap-3">
            <Campo rotulo="Objetivo"><input className="input" value={f.objetivo} onChange={e => setF({ ...f, objetivo: e.target.value })} /></Campo>
            <Campo rotulo="Data do atendimento"><input className="input" type="date" required value={f.data_atendimento} onChange={e => setF({ ...f, data_atendimento: e.target.value })} /></Campo>
            <Campo rotulo="Início do tratamento"><input className="input" type="date" value={f.inicio} onChange={e => setF({ ...f, inicio: e.target.value })} /></Campo>
          </div>
          <div className="flex gap-2"><button className="btn-primary">Criar protocolo</button><button type="button" className="btn-ghost" onClick={() => setAberto(false)}>Cancelar</button></div>
        </form>
      )}
      {lista === null ? <Carregando /> : lista.length === 0 ? <Vazio texto="Nenhum protocolo registrado." /> : (
        <ul className="space-y-3">{lista.map(p => <Cartao key={p.id} p={p} pacienteId={pacienteId} recarregar={carregar} setErro={setErro} />)}</ul>
      )}
    </div>
  )
}
