'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { msgErro, ok } from '@/lib/db'
import { Consulta, ItemProtocolo, Paciente, Protocolo, Queixa, ROTULO_RESULTADO, ROTULO_TIPO } from '@/lib/tipos'
import { fmtData, vazioParaNulo } from '@/lib/util'
import { Campo, Carregando, Chip, Erro, tipoResultado, Vazio } from '@/components/Ui'

type ProtAtivo = Protocolo & { itens_protocolo: ItemProtocolo[] }

export default function Resumo({ paciente, aoSalvar }: { paciente: Paciente; aoSalvar: () => void }) {
  const [queixas, setQueixas] = useState<Queixa[] | null>(null)
  const [protocolos, setProtocolos] = useState<ProtAtivo[]>([])
  const [ultima, setUltima] = useState<Consulta | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [edit, setEdit] = useState(false)
  const [f, setF] = useState({
    nome: paciente.nome, data_nascimento: paciente.data_nascimento ?? '', sexo: paciente.sexo ?? '',
    telefone: paciente.telefone ?? '', email: paciente.email ?? '', profissao: paciente.profissao ?? '', observacoes: paciente.observacoes ?? '',
  })

  useEffect(() => {
    (async () => {
      try {
        const [q, p, c] = await Promise.all([
          ok<Queixa[]>(supabase.from('queixas').select('*').eq('paciente_id', paciente.id).eq('status', 'persiste')),
          ok<ProtAtivo[]>(supabase.from('protocolos').select('*, itens_protocolo(*)').eq('paciente_id', paciente.id).eq('status', 'ativo')),
          ok<Consulta[]>(supabase.from('consultas').select('*').eq('paciente_id', paciente.id).order('data', { ascending: false }).limit(1)),
        ])
        setQueixas(q); setProtocolos(p); setUltima(c[0] ?? null)
      } catch (e) { setErro(msgErro(e)) }
    })()
  }, [paciente.id])

  async function salvar(e: React.FormEvent) {
    e.preventDefault(); setErro(null)
    try {
      await ok(supabase.from('pacientes').update({
        nome: f.nome.trim(), data_nascimento: vazioParaNulo(f.data_nascimento), sexo: vazioParaNulo(f.sexo),
        telefone: vazioParaNulo(f.telefone), email: vazioParaNulo(f.email), profissao: vazioParaNulo(f.profissao), observacoes: vazioParaNulo(f.observacoes),
      }).eq('id', paciente.id).select())
      setEdit(false); aoSalvar()
    } catch (e) { setErro(msgErro(e)) }
  }

  return (
    <div className="space-y-4">
      <Erro msg={erro} />
      <section className="card space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="h-section">Dados do paciente</h2>
          {!edit && <button className="btn-secondary" onClick={() => setEdit(true)}>Editar</button>}
        </div>
        {!edit ? (
          <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
            {[['Nascimento', fmtData(paciente.data_nascimento)], ['Sexo', paciente.sexo ?? '—'], ['Telefone', paciente.telefone ?? '—'],
              ['E-mail', paciente.email ?? '—'], ['Profissão', paciente.profissao ?? '—']].map(([k, v]) => (
              <div key={k}><dt className="label !mb-0">{k}</dt><dd>{v}</dd></div>
            ))}
            {paciente.observacoes && <div className="sm:col-span-2"><dt className="label !mb-0">Observações</dt><dd className="whitespace-pre-wrap">{paciente.observacoes}</dd></div>}
          </dl>
        ) : (
          <form onSubmit={salvar} className="space-y-3">
            <Campo rotulo="Nome"><input className="input" required value={f.nome} onChange={e => setF({ ...f, nome: e.target.value })} /></Campo>
            <div className="grid sm:grid-cols-2 gap-3">
              <Campo rotulo="Data de nascimento"><input className="input" type="date" value={f.data_nascimento} onChange={e => setF({ ...f, data_nascimento: e.target.value })} /></Campo>
              <Campo rotulo="Sexo"><input className="input" value={f.sexo} onChange={e => setF({ ...f, sexo: e.target.value })} /></Campo>
              <Campo rotulo="Telefone"><input className="input" type="tel" value={f.telefone} onChange={e => setF({ ...f, telefone: e.target.value })} /></Campo>
              <Campo rotulo="E-mail"><input className="input" type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></Campo>
              <Campo rotulo="Profissão"><input className="input" value={f.profissao} onChange={e => setF({ ...f, profissao: e.target.value })} /></Campo>
            </div>
            <Campo rotulo="Observações"><textarea className="input min-h-[80px]" value={f.observacoes} onChange={e => setF({ ...f, observacoes: e.target.value })} /></Campo>
            <div className="flex gap-2"><button className="btn-primary">Salvar</button><button type="button" className="btn-ghost" onClick={() => setEdit(false)}>Cancelar</button></div>
          </form>
        )}
      </section>

      <section className="card space-y-2">
        <h2 className="h-section">Queixas que ainda persistem</h2>
        {queixas === null ? <Carregando /> : queixas.length === 0 ? <Vazio texto="Nenhuma queixa persistindo." /> : (
          <ul className="space-y-1">{queixas.map(q => <li key={q.id} className="flex items-center gap-2"><Chip tipo="atencao">Persiste</Chip><span className="font-semibold">{q.descricao}</span>{q.intensidade !== null && <span className="text-ink-soft">({q.intensidade}/10)</span>}</li>)}</ul>
        )}
      </section>

      <section className="card space-y-3">
        <h2 className="h-section">Protocolo em andamento</h2>
        {protocolos.length === 0 ? <Vazio texto="Nenhum protocolo ativo." /> : protocolos.map(p => (
          <div key={p.id} className="space-y-1">
            <p className="font-bold">{p.nome} <span className="text-ink-soft font-normal">· desde {fmtData(p.inicio)}</span> <Chip tipo={tipoResultado(p.resultado)}>{ROTULO_RESULTADO[p.resultado]}</Chip></p>
            <ul className="list-disc pl-6">
              {p.itens_protocolo.filter(i => i.status !== 'encerrado' && i.status !== 'suspenso').map(i => (
                <li key={i.id}>{i.nome} ({ROTULO_TIPO[i.tipo]}){i.dose ? ` — ${i.dose}` : ''}{i.frequencia ? `, ${i.frequencia}` : ''}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {ultima && (
        <section className="card space-y-1">
          <h2 className="h-section">Última consulta · {fmtData(ultima.data)}</h2>
          {ultima.resumo && <p className="whitespace-pre-wrap">{ultima.resumo}</p>}
          {ultima.proximos_passos && <p><span className="font-semibold">Próximos passos: </span>{ultima.proximos_passos}</p>}
        </section>
      )}
    </div>
  )
}
