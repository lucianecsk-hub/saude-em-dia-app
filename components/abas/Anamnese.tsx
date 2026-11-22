'use client'

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { msgErro, ok } from '@/lib/db'
import { Anamnese as TAnamnese, CAMPOS_ANAMNESE } from '@/lib/tipos'
import { fmtData, hoje, vazioParaNulo } from '@/lib/util'
import { Campo, Carregando, Erro, Vazio } from '@/components/Ui'

export default function Anamnese({ pacienteId }: { pacienteId: string }) {
  const [lista, setLista] = useState<TAnamnese[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [editando, setEditando] = useState<string | 'nova' | null>(null)
  const [data, setData] = useState(hoje())
  const [dados, setDados] = useState<Record<string, string>>({})
  const [obs, setObs] = useState('')
  const [salvando, setSalvando] = useState(false)

  const carregar = useCallback(async () => {
    try {
      setLista(await ok<TAnamnese[]>(supabase.from('anamneses').select('*').eq('paciente_id', pacienteId).order('data', { ascending: false })))
    } catch (e) { setErro(msgErro(e)) }
  }, [pacienteId])
  useEffect(() => { carregar() }, [carregar])

  function abrir(a: TAnamnese | null) {
    setEditando(a ? a.id : 'nova')
    setData(a ? a.data : hoje())
    setDados(a ? a.dados : {})
    setObs(a?.observacoes ?? '')
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault(); setErro(null); setSalvando(true)
    const corpo = { data, dados, observacoes: vazioParaNulo(obs) }
    try {
      if (editando === 'nova') await ok(supabase.from('anamneses').insert({ paciente_id: pacienteId, ...corpo }).select())
      else await ok(supabase.from('anamneses').update(corpo).eq('id', editando!).select())
      setEditando(null); await carregar()
    } catch (e) { setErro(msgErro(e)) } finally { setSalvando(false) }
  }

  return (
    <div className="space-y-4">
      <Erro msg={erro} />
      {editando === null ? (
        <button className="btn-primary" onClick={() => abrir(null)}>Nova folha de anamnese</button>
      ) : (
        <form onSubmit={salvar} className="card space-y-3">
          <h2 className="h-section">{editando === 'nova' ? 'Nova anamnese' : 'Editar anamnese'}</h2>
          <Campo rotulo="Data"><input className="input !w-auto" type="date" value={data} onChange={e => setData(e.target.value)} /></Campo>
          {CAMPOS_ANAMNESE.map(c => (
            <Campo key={c.chave} rotulo={c.rotulo}>
              <textarea className="input min-h-[88px]" value={dados[c.chave] ?? ''} onChange={e => setDados({ ...dados, [c.chave]: e.target.value })} />
            </Campo>
          ))}
          <Campo rotulo="Observações gerais">
            <textarea className="input min-h-[88px]" value={obs} onChange={e => setObs(e.target.value)} />
          </Campo>
          <div className="flex gap-2">
            <button className="btn-primary" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</button>
            <button type="button" className="btn-ghost" onClick={() => setEditando(null)}>Cancelar</button>
          </div>
        </form>
      )}

      {lista === null ? <Carregando /> : lista.length === 0 ? <Vazio texto="Nenhuma anamnese registrada." /> : (
        <ul className="space-y-3">
          {lista.map(a => (
            <li key={a.id} className="card space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-lg">Anamnese de {fmtData(a.data)}</h3>
                <button className="btn-secondary" onClick={() => abrir(a)}>Editar</button>
              </div>
              {CAMPOS_ANAMNESE.filter(c => a.dados[c.chave]).map(c => (
                <div key={c.chave}><p className="label !mb-0">{c.rotulo}</p><p className="whitespace-pre-wrap">{a.dados[c.chave]}</p></div>
              ))}
              {a.observacoes && <div><p className="label !mb-0">Observações gerais</p><p className="whitespace-pre-wrap">{a.observacoes}</p></div>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
