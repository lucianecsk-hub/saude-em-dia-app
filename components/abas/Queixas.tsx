'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { msgErro, ok } from '@/lib/db'
import { Queixa, ROTULO_STATUS_QUEIXA, StatusQueixa } from '@/lib/tipos'
import { fmtData, hoje, vazioParaNulo } from '@/lib/util'
import { Campo, Carregando, Chip, confirmarRemocao, Erro, Vazio } from '@/components/Ui'

export const tipoQueixa = (s: StatusQueixa) => (s === 'persiste' ? 'atencao' : 'ok') as 'atencao' | 'ok'

export default function Queixas({ pacienteId }: { pacienteId: string }) {
  const [lista, setLista] = useState<Queixa[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [f, setF] = useState({ descricao: '', inicio: '', intensidade: '', observacoes: '' })

  const carregar = useCallback(async () => {
    try {
      setLista(await ok<Queixa[]>(supabase.from('queixas').select('*').eq('paciente_id', pacienteId).order('created_at', { ascending: false })))
    } catch (e) { setErro(msgErro(e)) }
  }, [pacienteId])
  useEffect(() => { carregar() }, [carregar])

  async function adicionar(e: React.FormEvent) {
    e.preventDefault(); setErro(null)
    try {
      await ok(supabase.from('queixas').insert({
        paciente_id: pacienteId, descricao: f.descricao.trim(), inicio: vazioParaNulo(f.inicio),
        intensidade: f.intensidade === '' ? null : Number(f.intensidade), observacoes: vazioParaNulo(f.observacoes),
      }).select())
      setF({ descricao: '', inicio: '', intensidade: '', observacoes: '' })
      await carregar()
    } catch (e) { setErro(msgErro(e)) }
  }

  async function mudarStatus(q: Queixa, status: StatusQueixa) {
    try {
      await ok(supabase.from('queixas').update({ status, resolvida_em: status === 'resolvida' ? hoje() : null }).eq('id', q.id).select())
      await carregar()
    } catch (e) { setErro(msgErro(e)) }
  }

  async function remover(q: Queixa) {
    if (!confirmarRemocao(`a queixa "${q.descricao}"`)) return
    try { await ok(supabase.from('queixas').delete().eq('id', q.id).select()); await carregar() } catch (e) { setErro(msgErro(e)) }
  }

  const ordem: Record<string, number> = { persiste: 0, melhorou: 1, resolvida: 2 }
  const ordenada = [...(lista ?? [])].sort((a, b) => ordem[a.status] - ordem[b.status])

  return (
    <div className="space-y-4">
      <Erro msg={erro} />
      <form onSubmit={adicionar} className="card space-y-3">
        <h2 className="h-section">Nova queixa</h2>
        <Campo rotulo="Descrição">
          <input className="input" required placeholder="Ex.: cansaço ao acordar" value={f.descricao} onChange={e => setF({ ...f, descricao: e.target.value })} />
        </Campo>
        <div className="grid sm:grid-cols-3 gap-3">
          <Campo rotulo="Desde quando"><input className="input" type="date" value={f.inicio} onChange={e => setF({ ...f, inicio: e.target.value })} /></Campo>
          <Campo rotulo="Intensidade (0 a 10)">
            <input className="input" type="number" min={0} max={10} value={f.intensidade} onChange={e => setF({ ...f, intensidade: e.target.value })} />
          </Campo>
          <Campo rotulo="Observações"><input className="input" value={f.observacoes} onChange={e => setF({ ...f, observacoes: e.target.value })} /></Campo>
        </div>
        <button className="btn-primary"><Plus className="w-5 h-5" aria-hidden /> Adicionar queixa</button>
      </form>

      {lista === null ? <Carregando /> : ordenada.length === 0 ? <Vazio texto="Nenhuma queixa registrada." /> : (
        <ul className="space-y-2">
          {ordenada.map(q => (
            <li key={q.id} className="card space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-lg">{q.descricao}</p>
                  <p className="text-sm text-ink-soft">
                    Desde {fmtData(q.inicio)}{q.intensidade !== null ? ` · Intensidade ${q.intensidade}/10` : ''}
                    {q.resolvida_em ? ` · Resolvida em ${fmtData(q.resolvida_em)}` : ''}
                  </p>
                  {q.observacoes && <p className="mt-1">{q.observacoes}</p>}
                </div>
                <Chip tipo={tipoQueixa(q.status)}>{ROTULO_STATUS_QUEIXA[q.status]}</Chip>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select aria-label="Mudar situação" className="input !w-auto" value={q.status} onChange={e => mudarStatus(q, e.target.value as StatusQueixa)}>
                  {(Object.keys(ROTULO_STATUS_QUEIXA) as StatusQueixa[]).map(s => <option key={s} value={s}>{ROTULO_STATUS_QUEIXA[s]}</option>)}
                </select>
                <button className="btn-danger" onClick={() => remover(q)}><Trash2 className="w-5 h-5" aria-hidden /> Remover</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
