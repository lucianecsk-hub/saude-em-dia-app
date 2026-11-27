'use client'

import { useRef, useState } from 'react'
import { ScanLine } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth-context'
import { msgErro, ok } from '@/lib/db'
import type { ExameLido, RespostaLeitura } from '@/lib/leitura'
import { Erro } from '@/components/Ui'

export type Leitura = { exame: ExameLido; custo: number | null; anexoId: string; abrirOriginal: () => void }

const TIPOS = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']

export default function LerExame({ pacienteId, aoLer }: { pacienteId: string; aoLer: (l: Leitura) => void }) {
  const { user } = useAuth()
  const entrada = useRef<HTMLInputElement>(null)
  const [lendo, setLendo] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function enviar(e: React.ChangeEvent<HTMLInputElement>) {
    const arq = e.target.files?.[0]
    e.target.value = ''
    if (!arq || !user) return
    setErro(null)
    if (!TIPOS.includes(arq.type)) { setErro('Envie um PDF, JPG, PNG ou WEBP.'); return }
    if (arq.size > 20 * 1024 * 1024) { setErro('O arquivo passa de 20 MB.'); return }
    setLendo(true)
    try {
      // 1. Guarda o original na aba Arquivos.
      const limpo = arq.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9._-]/g, '_')
      const caminho = `${user.id}/${pacienteId}/${Date.now()}-${limpo}`
      const up = await supabase.storage.from('exames').upload(caminho, arq, { contentType: arq.type })
      if (up.error) throw new Error(up.error.message)
      const anexo = await ok<{ id: string }>(supabase.from('anexos').insert({
        paciente_id: pacienteId, nome_arquivo: arq.name, storage_path: caminho, tipo_mime: arq.type, tamanho_bytes: arq.size,
      }).select('id').single())
      // 2. Pede a leitura ao servidor.
      const { data } = await supabase.auth.getSession()
      const r = await fetch('/api/ler-exame', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${data.session?.access_token ?? ''}` },
        body: JSON.stringify({ caminho }),
      })
      const corpo = await r.json().catch(() => null)
      if (!r.ok || !corpo) throw new Error(`${corpo?.erro ?? 'A leitura falhou.'} O arquivo ficou guardado na aba Arquivos.`)
      const lido = corpo as RespostaLeitura
      aoLer({
        exame: lido.exame, custo: lido.custo_usd, anexoId: anexo.id,
        abrirOriginal: async () => {
          const janela = window.open('', '_blank')
          const link = await supabase.storage.from('exames').createSignedUrl(caminho, 600)
          if (janela && link.data) janela.location.href = link.data.signedUrl
          else { janela?.close(); setErro('Não consegui abrir o arquivo. Veja na aba Arquivos.') }
        },
      })
    } catch (e2) { setErro(msgErro(e2)) } finally { setLendo(false) }
  }

  return (
    <div className="card space-y-3">
      <h2 className="h-section">Ler exame automaticamente</h2>
      <Erro msg={erro} />
      <input ref={entrada} type="file" accept={TIPOS.join(',')} className="hidden" onChange={enviar} />
      <button type="button" className="btn-primary" disabled={lendo} onClick={() => entrada.current?.click()}>
        <ScanLine className="w-5 h-5" aria-hidden /> {lendo ? 'Lendo o exame, aguarde...' : 'Enviar PDF ou foto'}
      </button>
      <p className="text-sm text-ink-soft">
        O arquivo é enviado à Anthropic para leitura. Use somente com autorização da pessoa. Você confere tudo antes de salvar.
      </p>
    </div>
  )
}
