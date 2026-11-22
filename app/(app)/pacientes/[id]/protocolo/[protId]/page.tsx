'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, Printer } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { msgErro, ok } from '@/lib/db'
import { ItemProtocolo, Paciente, Protocolo, ROTULO_TIPO } from '@/lib/tipos'
import { fmtData, idade } from '@/lib/util'
import { Carregando, Erro } from '@/components/Ui'

type ProtComItens = Protocolo & { itens_protocolo: ItemProtocolo[] }

export default function ImprimirProtocolo() {
  const { id, protId } = useParams<{ id: string; protId: string }>()
  const [p, setP] = useState<Paciente | null>(null)
  const [prot, setProt] = useState<ProtComItens | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [profissional, setProfissional] = useState('')
  const [recomendacoes, setRecomendacoes] = useState('')
  const [inativos, setInativos] = useState(false)

  useEffect(() => {
    try { setProfissional(localStorage.getItem('sed_profissional') ?? '') } catch { /* sem armazenamento */ }
    ;(async () => {
      try {
        const [pa, pr] = await Promise.all([
          ok<Paciente>(supabase.from('pacientes').select('*').eq('id', id).single()),
          ok<ProtComItens>(supabase.from('protocolos').select('*, itens_protocolo(*)').eq('id', protId).single()),
        ])
        setP(pa); setProt(pr)
      } catch (e) { setErro(msgErro(e)) }
    })()
  }, [id, protId])

  if (erro) return <div className="space-y-3"><Erro msg={erro} /><Link href={`/pacientes/${id}`} className="btn-secondary">Voltar</Link></div>
  if (!p || !prot) return <Carregando />

  const itens = prot.itens_protocolo
    .filter(i => inativos || (i.status !== 'encerrado' && i.status !== 'suspenso'))
    .sort((a, b) => (a.inicio ?? '').localeCompare(b.inicio ?? ''))

  return (
    <div className="space-y-4">
      <div className="no-print space-y-3">
        <Link href={`/pacientes/${id}`} className="btn-ghost -ml-3"><ArrowLeft className="w-5 h-5" aria-hidden /> Voltar para a ficha</Link>
        <div className="card space-y-3">
          <h1 className="h-section">Imprimir protocolo</h1>
          <p className="text-ink-soft">Confira a folha abaixo. Depois toque em &quot;Imprimir / salvar PDF&quot; e escolha &quot;Salvar como PDF&quot; na janela que abrir.</p>
          <label className="flex items-center gap-3 min-h-[44px]">
            <input type="checkbox" className="w-5 h-5 accent-brand" checked={inativos} onChange={e => setInativos(e.target.checked)} />
            Incluir itens suspensos ou encerrados
          </label>
          <label className="block"><span className="label">Recomendações gerais (aparecem no final)</span>
            <textarea className="input min-h-[80px]" value={recomendacoes} onChange={e => setRecomendacoes(e.target.value)} /></label>
          <label className="block"><span className="label">Nome do profissional (aparece no rodapé)</span>
            <input className="input" value={profissional} onChange={e => { setProfissional(e.target.value); try { localStorage.setItem('sed_profissional', e.target.value) } catch { /* ignora */ } }} /></label>
          <button className="btn-primary" onClick={() => window.print()}><Printer className="w-5 h-5" aria-hidden /> Imprimir / salvar PDF</button>
        </div>
      </div>

      <article className="print-page card space-y-5 !p-6 sm:!p-8">
        <header className="border-b-2 border-brand pb-3">
          <p className="text-brand font-bold tracking-wide uppercase text-sm">Protocolo de acompanhamento</p>
          <h1 className="text-3xl font-bold mt-1">{p.nome}</h1>
          <p className="text-lg">
            {p.data_nascimento ? <>Nascimento: <b>{fmtData(p.data_nascimento)}</b> · Idade: <b>{idade(p.data_nascimento)}</b></> : 'Data de nascimento não informada'}
          </p>
          <p className="text-lg">Data do atendimento: <b>{fmtData(prot.data_atendimento)}</b> · Início do tratamento: <b>{fmtData(prot.inicio)}</b>{prot.fim ? <> · Término previsto: <b>{fmtData(prot.fim)}</b></> : null}</p>
          <p className="text-ink-soft">{prot.nome}{prot.objetivo ? ` · Objetivo: ${prot.objetivo}` : ''}</p>
        </header>

        {itens.length === 0 ? <p>Este protocolo ainda não tem itens.</p> : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b-2 border-brand-line text-sm">
                <th className="py-2 pr-3">Produto recomendado</th><th className="pr-3">Dosagem</th>
                <th className="pr-3">Horário</th><th>Tempo de administração</th>
              </tr>
            </thead>
            <tbody>
              {itens.map(i => (
                <tr key={i.id} className="border-b border-brand-line align-top avoid-break">
                  <td className="py-2 pr-3">
                    <p className="font-bold">{i.nome}</p>
                    <p className="text-sm text-ink-soft">{ROTULO_TIPO[i.tipo]}</p>
                    {i.orientacoes && <p className="text-sm mt-1">{i.orientacoes}</p>}
                  </td>
                  <td className="pr-3">{[i.dose, i.frequencia].filter(Boolean).join(' · ') || '—'}</td>
                  <td className="pr-3">{i.horario ?? '—'}</td>
                  <td>{i.duracao ?? '—'}{i.inicio ? <span className="block text-sm text-ink-soft">a partir de {fmtData(i.inicio)}</span> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {recomendacoes.trim() && (
          <section className="avoid-break space-y-1"><h2 className="h-section">Recomendações</h2><p className="whitespace-pre-wrap">{recomendacoes}</p></section>
        )}

        <footer className="border-t border-brand-line pt-3 text-ink-soft text-sm">
          {profissional ? <p className="font-semibold text-ink">{profissional}</p> : null}
          <p>Siga as orientações acima. Em caso de dúvida ou reação inesperada, procure o profissional responsável.</p>
        </footer>
      </article>
    </div>
  )
}
