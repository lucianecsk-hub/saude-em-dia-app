'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, FileDown } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { msgErro, ok } from '@/lib/db'
import { Paciente } from '@/lib/tipos'
import { fmtData, idade } from '@/lib/util'
import { Carregando, Erro } from '@/components/Ui'
import Historico from '@/components/abas/Historico'
import Resumo from '@/components/abas/Resumo'
import Anamnese from '@/components/abas/Anamnese'
import Queixas from '@/components/abas/Queixas'
import Exames from '@/components/abas/Exames'
import Protocolos from '@/components/abas/Protocolos'
import Evolucao from '@/components/abas/Evolucao'
import Arquivos from '@/components/abas/Arquivos'

const ABAS = [
  { id: 'tudo', nome: 'Tudo' }, { id: 'resumo', nome: 'Dados' }, { id: 'anamnese', nome: 'Anamnese' }, { id: 'queixas', nome: 'Queixas' },
  { id: 'exames', nome: 'Exames' }, { id: 'protocolos', nome: 'Protocolos' },
  { id: 'evolucao', nome: 'Consultas' }, { id: 'arquivos', nome: 'Arquivos' },
] as const

export default function Ficha() {
  const { id } = useParams<{ id: string }>()
  const [p, setP] = useState<Paciente | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [aba, setAba] = useState<(typeof ABAS)[number]['id']>('tudo')

  const carregar = useCallback(async () => {
    try { setP(await ok<Paciente>(supabase.from('pacientes').select('*').eq('id', id).single())) } catch (e) { setErro(msgErro(e)) }
  }, [id])
  useEffect(() => { carregar() }, [carregar])

  if (erro) return <div className="space-y-3"><Erro msg={erro} /><Link href="/pacientes" className="btn-secondary">Voltar</Link></div>
  if (!p) return <Carregando />

  return (
    <div className="space-y-4">
      <Link href="/pacientes" className="btn-ghost -ml-3"><ArrowLeft className="w-5 h-5" aria-hidden /> Pacientes</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{p.nome}</h1>
          <p className="text-ink-soft">{[idade(p.data_nascimento), p.data_nascimento ? `nascimento ${fmtData(p.data_nascimento)}` : ''].filter(Boolean).join(' · ')}</p>
        </div>
        <Link href={`/pacientes/${p.id}/relatorio`} className="btn-primary"><FileDown className="w-5 h-5" aria-hidden /> Gerar PDF</Link>
      </div>

      <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-brand-line -mx-4 px-4">
        {ABAS.map(a => (
          <button key={a.id} role="tab" aria-selected={aba === a.id} onClick={() => setAba(a.id)}
            className={`shrink-0 min-h-[44px] px-4 font-semibold border-b-4 transition-colors ${aba === a.id ? 'border-brand text-brand' : 'border-transparent text-ink-soft hover:text-ink'}`}>
            {a.nome}
          </button>
        ))}
      </div>

      {aba === 'tudo' && <Historico paciente={p} />}
      {aba === 'resumo' && <Resumo paciente={p} aoSalvar={carregar} />}
      {aba === 'anamnese' && <Anamnese pacienteId={p.id} />}
      {aba === 'queixas' && <Queixas pacienteId={p.id} />}
      {aba === 'exames' && <Exames pacienteId={p.id} nomePaciente={p.nome} />}
      {aba === 'protocolos' && <Protocolos pacienteId={p.id} />}
      {aba === 'evolucao' && <Evolucao pacienteId={p.id} />}
      {aba === 'arquivos' && <Arquivos pacienteId={p.id} />}
    </div>
  )
}
