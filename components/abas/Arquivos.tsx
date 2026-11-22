'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { FileText, Trash2, Upload } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth-context'
import { msgErro, ok } from '@/lib/db'
import { Anexo, Exame } from '@/lib/tipos'
import { fmtData } from '@/lib/util'
import { Campo, Carregando, confirmarRemocao, Erro, Vazio } from '@/components/Ui'

const LIMITE = 20 * 1024 * 1024

export default function Arquivos({ pacienteId }: { pacienteId: string }) {
  const { user } = useAuth()
  const [lista, setLista] = useState<Anexo[] | null>(null)
  const [exames, setExames] = useState<Pick<Exame, 'id' | 'nome' | 'data_coleta'>[]>([])
  const [exameId, setExameId] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const entrada = useRef<HTMLInputElement>(null)

  const carregar = useCallback(async () => {
    try {
      const [a, e] = await Promise.all([
        ok<Anexo[]>(supabase.from('anexos').select('*').eq('paciente_id', pacienteId).order('created_at', { ascending: false })),
        ok<Pick<Exame, 'id' | 'nome' | 'data_coleta'>[]>(supabase.from('exames').select('id, nome, data_coleta').eq('paciente_id', pacienteId).order('data_coleta', { ascending: false })),
      ])
      setLista(a); setExames(e)
    } catch (e) { setErro(msgErro(e)) }
  }, [pacienteId])
  useEffect(() => { carregar() }, [carregar])

  async function enviar(e: React.ChangeEvent<HTMLInputElement>) {
    const arq = e.target.files?.[0]
    if (!arq || !user) return
    setErro(null)
    if (arq.size > LIMITE) { setErro('O arquivo passa de 20 MB.'); e.target.value = ''; return }
    setEnviando(true)
    const limpo = arq.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9._-]/g, '_')
    const caminho = `${user.id}/${pacienteId}/${Date.now()}-${limpo}`
    try {
      const up = await supabase.storage.from('exames').upload(caminho, arq, { contentType: arq.type })
      if (up.error) throw new Error(up.error.message)
      await ok(supabase.from('anexos').insert({
        paciente_id: pacienteId, exame_id: exameId || null, nome_arquivo: arq.name,
        storage_path: caminho, tipo_mime: arq.type, tamanho_bytes: arq.size,
      }).select())
      await carregar()
    } catch (e2) { setErro(msgErro(e2)) } finally { setEnviando(false); if (entrada.current) entrada.current.value = '' }
  }

  async function abrir(a: Anexo) {
    const { data, error } = await supabase.storage.from('exames').createSignedUrl(a.storage_path, 120)
    if (error || !data) { setErro(error?.message ?? 'Não foi possível abrir o arquivo.'); return }
    window.open(data.signedUrl, '_blank', 'noopener')
  }

  async function remover(a: Anexo) {
    if (!confirmarRemocao(`o arquivo "${a.nome_arquivo}"`)) return
    try {
      const r = await supabase.storage.from('exames').remove([a.storage_path])
      if (r.error) throw new Error(r.error.message)
      await ok(supabase.from('anexos').delete().eq('id', a.id).select())
      await carregar()
    } catch (e) { setErro(msgErro(e)) }
  }

  const nomeExame = (id: string | null) => { const x = exames.find(e => e.id === id); return x ? `${x.nome} (${fmtData(x.data_coleta)})` : null }

  return (
    <div className="space-y-4">
      <Erro msg={erro} />
      <div className="card space-y-3">
        <h2 className="h-section">Anexar PDF ou foto de exame</h2>
        <Campo rotulo="Ligar a um exame (opcional)">
          <select className="input" value={exameId} onChange={e => setExameId(e.target.value)}>
            <option value="">Sem ligação</option>{exames.map(x => <option key={x.id} value={x.id}>{x.nome} — {fmtData(x.data_coleta)}</option>)}
          </select>
        </Campo>
        <input ref={entrada} type="file" accept="application/pdf,image/jpeg,image/png,image/webp,image/heic" className="hidden" onChange={enviar} />
        <button className="btn-primary" disabled={enviando} onClick={() => entrada.current?.click()}>
          <Upload className="w-5 h-5" aria-hidden /> {enviando ? 'Enviando...' : 'Escolher arquivo'}
        </button>
        <p className="text-sm text-ink-soft">PDF, JPG, PNG, WEBP ou HEIC, até 20 MB. Os arquivos ficam privados.</p>
      </div>
      {lista === null ? <Carregando /> : lista.length === 0 ? <Vazio texto="Nenhum arquivo anexado." /> : (
        <ul className="space-y-2">
          {lista.map(a => (
            <li key={a.id} className="card flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold flex items-center gap-2 break-all"><FileText className="w-5 h-5 shrink-0" aria-hidden /> {a.nome_arquivo}</p>
                <p className="text-sm text-ink-soft">Enviado em {fmtData(a.created_at.slice(0, 10))}{nomeExame(a.exame_id) ? ` · ${nomeExame(a.exame_id)}` : ''}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn-secondary" onClick={() => abrir(a)}>Abrir</button>
                <button className="btn-danger" onClick={() => remover(a)}><Trash2 className="w-5 h-5" aria-hidden /> Remover</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
