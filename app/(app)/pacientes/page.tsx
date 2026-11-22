'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ChevronRight, Plus, Search } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { msgErro, ok } from '@/lib/db'
import { Paciente } from '@/lib/tipos'
import { idade, vazioParaNulo } from '@/lib/util'
import { Campo, Carregando, Chip, Erro, Vazio } from '@/components/Ui'

export default function ListaPacientes() {
  const [pacientes, setPacientes] = useState<Paciente[] | null>(null)
  const [persistem, setPersistem] = useState<Record<string, number>>({})
  const [busca, setBusca] = useState('')
  const [novo, setNovo] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [form, setForm] = useState({ nome: '', data_nascimento: '', telefone: '', email: '' })
  const [salvando, setSalvando] = useState(false)

  const carregar = useCallback(async () => {
    try {
      const [p, q] = await Promise.all([
        ok<Paciente[]>(supabase.from('pacientes').select('*').eq('ativo', true).order('nome')),
        ok<{ paciente_id: string }[]>(supabase.from('queixas').select('paciente_id').eq('status', 'persiste')),
      ])
      setPacientes(p)
      const cont: Record<string, number> = {}
      q.forEach(x => { cont[x.paciente_id] = (cont[x.paciente_id] ?? 0) + 1 })
      setPersistem(cont)
    } catch (e) { setErro(msgErro(e)) }
  }, [])

  useEffect(() => { carregar() }, [carregar])

  const filtrados = useMemo(
    () => (pacientes ?? []).filter(p => p.nome.toLowerCase().includes(busca.trim().toLowerCase())),
    [pacientes, busca]
  )

  async function criar(e: React.FormEvent) {
    e.preventDefault()
    setSalvando(true); setErro(null)
    try {
      await ok(supabase.from('pacientes').insert({
        nome: form.nome.trim(),
        data_nascimento: vazioParaNulo(form.data_nascimento),
        telefone: vazioParaNulo(form.telefone),
        email: vazioParaNulo(form.email),
      }).select())
      setForm({ nome: '', data_nascimento: '', telefone: '', email: '' })
      setNovo(false)
      await carregar()
    } catch (e) { setErro(msgErro(e)) } finally { setSalvando(false) }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Pacientes</h1>
        <button className="btn-primary" onClick={() => setNovo(!novo)}>
          <Plus className="w-5 h-5" aria-hidden /> Novo paciente
        </button>
      </div>

      <Erro msg={erro} />

      {novo && (
        <form onSubmit={criar} className="card space-y-3">
          <h2 className="h-section">Novo paciente</h2>
          <Campo rotulo="Nome completo">
            <input className="input" required value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} />
          </Campo>
          <div className="grid sm:grid-cols-3 gap-3">
            <Campo rotulo="Data de nascimento">
              <input className="input" type="date" value={form.data_nascimento} onChange={e => setForm({ ...form, data_nascimento: e.target.value })} />
            </Campo>
            <Campo rotulo="Telefone">
              <input className="input" type="tel" value={form.telefone} onChange={e => setForm({ ...form, telefone: e.target.value })} />
            </Campo>
            <Campo rotulo="E-mail">
              <input className="input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </Campo>
          </div>
          <div className="flex gap-2">
            <button className="btn-primary" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</button>
            <button type="button" className="btn-ghost" onClick={() => setNovo(false)}>Cancelar</button>
          </div>
        </form>
      )}

      <div className="relative">
        <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" aria-hidden />
        <input className="input pl-10" placeholder="Buscar paciente pelo nome" value={busca} onChange={e => setBusca(e.target.value)} aria-label="Buscar paciente" />
      </div>

      {pacientes === null ? <Carregando /> : filtrados.length === 0 ? (
        <Vazio texto={pacientes.length === 0 ? 'Nenhum paciente ainda. Toque em "Novo paciente".' : 'Nenhum paciente encontrado.'} />
      ) : (
        <ul className="space-y-2">
          {filtrados.map(p => (
            <li key={p.id}>
              <Link href={`/pacientes/${p.id}`} className="card flex items-center justify-between gap-3 hover:bg-brand-light transition-colors">
                <div className="min-w-0">
                  <p className="font-bold text-lg truncate">{p.nome}</p>
                  <p className="text-ink-soft text-sm">{[idade(p.data_nascimento), p.telefone].filter(Boolean).join(' · ') || 'Sem dados de contato'}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {persistem[p.id] ? <Chip tipo="atencao">{persistem[p.id]} queixa(s) persistem</Chip> : null}
                  <ChevronRight className="w-5 h-5 text-ink-soft" aria-hidden />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
