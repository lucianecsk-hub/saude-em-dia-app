'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Printer } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { msgErro, ok } from '@/lib/db'
import { Anamnese as TAnamnese, Paciente } from '@/lib/tipos'
import { fmtData, hoje, idade, vazioParaNulo } from '@/lib/util'
import { respostasLegiveis } from '@/lib/anamnese-modelo'
import { Campo, Carregando, Erro, Vazio } from '@/components/Ui'
import FormularioAnamnese from '@/components/FormularioAnamnese'

export default function Anamnese({ pacienteId }: { pacienteId: string }) {
  const [lista, setLista] = useState<TAnamnese[] | null>(null)
  const [pac, setPac] = useState<Paciente | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [editando, setEditando] = useState<string | 'nova' | null>(null)
  const [data, setData] = useState(hoje())
  const [dados, setDados] = useState<Record<string, string>>({})
  const [obs, setObs] = useState('')
  const [salvando, setSalvando] = useState(false)

  const carregar = useCallback(async () => {
    try {
      const [l, p] = await Promise.all([
        ok<TAnamnese[]>(supabase.from('anamneses').select('*').eq('paciente_id', pacienteId).order('data', { ascending: false })),
        ok<Paciente>(supabase.from('pacientes').select('*').eq('id', pacienteId).single()),
      ])
      setLista(l); setPac(p)
    } catch (e) { setErro(msgErro(e)) }
  }, [pacienteId])
  useEffect(() => { carregar() }, [carregar])

  function abrir(a: TAnamnese | null) {
    setEditando(a ? a.id : 'nova')
    setData(a ? a.data : hoje())
    setObs(a?.observacoes ?? '')
    if (a) setDados(a.dados)
    else setDados({
      nome: pac?.nome ?? '', nascimento: pac?.data_nascimento ?? '', idade: pac?.data_nascimento ? idade(pac.data_nascimento).replace(' anos', '') : '',
      telefone: pac?.telefone ?? '', email: pac?.email ?? '', profissao: pac?.profissao ?? '',
    })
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

  const base = `/pacientes/${pacienteId}/anamnese`

  return (
    <div className="space-y-4">
      <Erro msg={erro} />
      {editando === null ? (
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={() => abrir(null)}>Nova ficha de anamnese</button>
          <Link href={`${base}/em-branco`} className="btn-secondary"><Printer className="w-5 h-5" aria-hidden /> Imprimir ficha em branco</Link>
        </div>
      ) : (
        <form onSubmit={salvar} className="space-y-4">
          <div className="card"><Campo rotulo="Data da ficha"><input className="input !w-auto" type="date" value={data} onChange={e => setData(e.target.value)} /></Campo></div>
          <FormularioAnamnese dados={dados} mudar={(k, v) => setDados(d => ({ ...d, [k]: v }))} />
          <div className="card"><Campo rotulo="Observações gerais">
            <textarea className="input min-h-[88px]" value={obs} onChange={e => setObs(e.target.value)} /></Campo></div>
          <div className="flex gap-2 sticky bottom-0 bg-paper py-3">
            <button className="btn-primary" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar ficha'}</button>
            <button type="button" className="btn-ghost" onClick={() => setEditando(null)}>Cancelar</button>
          </div>
        </form>
      )}

      {editando === null && (lista === null ? <Carregando /> : lista.length === 0 ? <Vazio texto="Nenhuma ficha de anamnese registrada." /> : (
        <ul className="space-y-3">
          {lista.map(a => (
            <li key={a.id} className="card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-lg">Anamnese de {fmtData(a.data)}</h3>
                <div className="flex gap-2">
                  <Link href={`${base}/${a.id}`} className="btn-secondary"><Printer className="w-5 h-5" aria-hidden /> Imprimir</Link>
                  <button className="btn-secondary" onClick={() => abrir(a)}>Editar</button>
                </div>
              </div>
              {respostasLegiveis(a.dados, true).map(s => (
                <div key={s.titulo} className="space-y-1">
                  <p className="font-bold text-brand">{s.titulo}</p>
                  {s.respostas.map((r, i) => <p key={i}><b>{r.rot}: </b><span className="whitespace-pre-wrap">{r.valor}</span></p>)}
                </div>
              ))}
              {a.observacoes && <div><p className="label !mb-0">Observações gerais</p><p className="whitespace-pre-wrap">{a.observacoes}</p></div>}
            </li>
          ))}
        </ul>
      ))}
    </div>
  )
}
