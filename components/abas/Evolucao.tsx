'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { msgErro, ok } from '@/lib/db'
import { Consulta, Protocolo } from '@/lib/tipos'
import { fmtData, hoje, vazioParaNulo } from '@/lib/util'
import { Campo, Carregando, confirmarRemocao, Erro, Vazio } from '@/components/Ui'

const vazio = { data: hoje(), protocolo_id: '', resumo: '', o_que_mudou: '', o_que_funcionou: '', o_que_deu_errado: '', proximos_passos: '' }
const BLOCOS: { chave: keyof Consulta; rotulo: string }[] = [
  { chave: 'resumo', rotulo: 'Resumo' },
  { chave: 'o_que_mudou', rotulo: 'O que mudou' },
  { chave: 'o_que_funcionou', rotulo: 'O que funcionou' },
  { chave: 'o_que_deu_errado', rotulo: 'O que não está funcionando' },
  { chave: 'proximos_passos', rotulo: 'Próximos passos' },
]

export default function Evolucao({ pacienteId }: { pacienteId: string }) {
  const [lista, setLista] = useState<Consulta[] | null>(null)
  const [protocolos, setProtocolos] = useState<Pick<Protocolo, 'id' | 'nome'>[]>([])
  const [erro, setErro] = useState<string | null>(null)
  const [aberto, setAberto] = useState(false)
  const [f, setF] = useState(vazio)

  const carregar = useCallback(async () => {
    try {
      const [c, p] = await Promise.all([
        ok<Consulta[]>(supabase.from('consultas').select('*').eq('paciente_id', pacienteId).order('data', { ascending: false })),
        ok<Pick<Protocolo, 'id' | 'nome'>[]>(supabase.from('protocolos').select('id, nome').eq('paciente_id', pacienteId)),
      ])
      setLista(c); setProtocolos(p)
    } catch (e) { setErro(msgErro(e)) }
  }, [pacienteId])
  useEffect(() => { carregar() }, [carregar])

  async function salvar(e: React.FormEvent) {
    e.preventDefault(); setErro(null)
    try {
      await ok(supabase.from('consultas').insert({
        paciente_id: pacienteId, data: f.data, protocolo_id: vazioParaNulo(f.protocolo_id),
        resumo: vazioParaNulo(f.resumo), o_que_mudou: vazioParaNulo(f.o_que_mudou), o_que_funcionou: vazioParaNulo(f.o_que_funcionou),
        o_que_deu_errado: vazioParaNulo(f.o_que_deu_errado), proximos_passos: vazioParaNulo(f.proximos_passos),
      }).select())
      setF({ ...vazio, data: hoje() }); setAberto(false); await carregar()
    } catch (e) { setErro(msgErro(e)) }
  }

  async function remover(c: Consulta) {
    if (!confirmarRemocao(`o registro de ${fmtData(c.data)}`)) return
    try { await ok(supabase.from('consultas').delete().eq('id', c.id).select()); await carregar() } catch (e) { setErro(msgErro(e)) }
  }

  const nomeProt = (id: string | null) => protocolos.find(p => p.id === id)?.nome

  return (
    <div className="space-y-4">
      <Erro msg={erro} />
      {!aberto ? <button className="btn-primary" onClick={() => setAberto(true)}><Plus className="w-5 h-5" aria-hidden /> Novo registro de consulta</button> : (
        <form onSubmit={salvar} className="card space-y-3">
          <h2 className="h-section">Novo registro de consulta</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <Campo rotulo="Data"><input className="input" type="date" required value={f.data} onChange={e => setF({ ...f, data: e.target.value })} /></Campo>
            <Campo rotulo="Protocolo relacionado">
              <select className="input" value={f.protocolo_id} onChange={e => setF({ ...f, protocolo_id: e.target.value })}>
                <option value="">Nenhum</option>{protocolos.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
            </Campo>
          </div>
          {BLOCOS.map(b => (
            <Campo key={b.chave} rotulo={b.rotulo}>
              <textarea className="input min-h-[72px]" value={f[b.chave as keyof typeof f] as string} onChange={e => setF({ ...f, [b.chave]: e.target.value })} />
            </Campo>
          ))}
          <div className="flex gap-2"><button className="btn-primary">Salvar</button><button type="button" className="btn-ghost" onClick={() => setAberto(false)}>Cancelar</button></div>
        </form>
      )}
      {lista === null ? <Carregando /> : lista.length === 0 ? <Vazio texto="Nenhum registro de consulta." /> : (
        <ul className="space-y-3">
          {lista.map(c => (
            <li key={c.id} className="card space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-lg">{fmtData(c.data)}</h3>
                  {nomeProt(c.protocolo_id) && <p className="text-sm text-ink-soft">Protocolo: {nomeProt(c.protocolo_id)}</p>}
                </div>
                <button className="btn-danger" onClick={() => remover(c)}><Trash2 className="w-5 h-5" aria-hidden /> Remover</button>
              </div>
              {BLOCOS.filter(b => c[b.chave]).map(b => (
                <div key={b.chave}><p className="label !mb-0">{b.rotulo}</p><p className="whitespace-pre-wrap">{c[b.chave] as string}</p></div>
              ))}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
