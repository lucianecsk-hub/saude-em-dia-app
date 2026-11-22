'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, Printer } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { msgErro, ok } from '@/lib/db'
import { Anamnese, Paciente } from '@/lib/tipos'
import { fmtData, hoje } from '@/lib/util'
import { Carregando, Erro } from '@/components/Ui'
import FichaImpressa from '@/components/FichaImpressa'

export default function ImprimirAnamnese() {
  const { id, aid } = useParams<{ id: string; aid: string }>()
  const emBranco = aid === 'em-branco'
  const [p, setP] = useState<Paciente | null>(null)
  const [a, setA] = useState<Anamnese | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [interna, setInterna] = useState(false)
  const [profissional, setProfissional] = useState('')

  useEffect(() => {
    try { setProfissional(localStorage.getItem('sed_profissional') ?? '') } catch { /* sem armazenamento */ }
    ;(async () => {
      try {
        setP(await ok<Paciente>(supabase.from('pacientes').select('*').eq('id', id).single()))
        if (!emBranco) setA(await ok<Anamnese>(supabase.from('anamneses').select('*').eq('id', aid).single()))
      } catch (e) { setErro(msgErro(e)) }
    })()
  }, [id, aid, emBranco])

  if (erro) return <div className="space-y-3"><Erro msg={erro} /><Link href={`/pacientes/${id}`} className="btn-secondary">Voltar</Link></div>
  if (!p || (!emBranco && !a)) return <Carregando />

  return (
    <div className="space-y-4">
      <div className="no-print space-y-3">
        <Link href={`/pacientes/${id}`} className="btn-ghost -ml-3"><ArrowLeft className="w-5 h-5" aria-hidden /> Voltar para a ficha</Link>
        <div className="card space-y-3">
          <h1 className="h-section">{emBranco ? 'Ficha de anamnese em branco' : 'Imprimir ficha de anamnese'}</h1>
          <p className="text-ink-soft">Toque em &quot;Imprimir / salvar PDF&quot; e escolha &quot;Salvar como PDF&quot; na janela que abrir.</p>
          {!emBranco && (
            <label className="flex items-center gap-3 min-h-[44px]">
              <input type="checkbox" className="w-5 h-5 accent-brand" checked={interna} onChange={e => setInterna(e.target.checked)} />
              Incluir anotações da profissional (uso interno)
            </label>
          )}
          <label className="block"><span className="label">Nome do profissional (aparece no rodapé)</span>
            <input className="input" value={profissional} onChange={e => { setProfissional(e.target.value); try { localStorage.setItem('sed_profissional', e.target.value) } catch { /* ignora */ } }} /></label>
          <button className="btn-primary" onClick={() => window.print()}><Printer className="w-5 h-5" aria-hidden /> Imprimir / salvar PDF</button>
        </div>
      </div>

      <article className="print-page card space-y-5 !p-6 sm:!p-8">
        <header className="border-b-2 border-brand pb-3">
          <p className="text-brand font-bold tracking-wide uppercase text-sm">Ficha de anamnese</p>
          {!emBranco && <h1 className="text-3xl font-bold mt-1">{p.nome}</h1>}
          <p className="text-lg">Data: <b>{emBranco ? '____/____/________' : fmtData(a!.data)}</b>{emBranco ? null : <span className="no-print"> </span>}</p>
        </header>
        <FichaImpressa dados={emBranco ? {} : a!.dados} incluirInterna={!emBranco && interna} />
        {!emBranco && a!.observacoes && <section className="avoid-break"><h2 className="h-section">Observações gerais</h2><p className="whitespace-pre-wrap">{a!.observacoes}</p></section>}
        <footer className="border-t border-brand-line pt-3 text-ink-soft text-sm">
          {profissional ? <p className="font-semibold text-ink">{profissional}</p> : null}
          <p>Informações confidenciais, usadas apenas para o acompanhamento. Impresso em {fmtData(hoje())}.</p>
        </footer>
      </article>
    </div>
  )
}
