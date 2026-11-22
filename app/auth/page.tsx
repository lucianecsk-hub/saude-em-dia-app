'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { HeartPulse } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Campo, Erro } from '@/components/Ui'

export default function Entrar() {
  const router = useRouter()
  const [modo, setModo] = useState<'entrar' | 'criar'>('entrar')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setErro(null); setAviso(null); setEnviando(true)
    try {
      if (modo === 'entrar') {
        const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
        if (error) throw error
        router.replace('/pacientes')
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password: senha })
        if (error) throw error
        if (data.session) router.replace('/pacientes')
        else setAviso('Conta criada. Confirme pelo e-mail que enviamos e depois entre.')
      }
    } catch (err) {
      const m = err instanceof Error ? err.message : ''
      setErro(m.includes('Invalid login') ? 'E-mail ou senha incorretos.' : m || 'Não foi possível entrar.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-brand text-white flex items-center justify-center">
            <HeartPulse className="w-7 h-7" aria-hidden />
          </div>
          <h1 className="text-2xl font-bold">Saúde em Dia</h1>
        </div>
        <form onSubmit={enviar} className="card space-y-4">
          <h2 className="h-section">{modo === 'entrar' ? 'Entrar' : 'Criar conta'}</h2>
          <Erro msg={erro} />
          {aviso && <p className="rounded-xl border border-ok/30 bg-green-50 text-ok p-3 font-medium">{aviso}</p>}
          <Campo rotulo="E-mail">
            <input className="input" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
          </Campo>
          <Campo rotulo="Senha">
            <input className="input" type="password" required minLength={8}
              autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'}
              value={senha} onChange={e => setSenha(e.target.value)} />
          </Campo>
          <button className="btn-primary w-full" disabled={enviando}>
            {enviando ? 'Aguarde...' : modo === 'entrar' ? 'Entrar' : 'Criar conta'}
          </button>
          <button type="button" className="btn-ghost w-full"
            onClick={() => { setModo(modo === 'entrar' ? 'criar' : 'entrar'); setErro(null); setAviso(null) }}>
            {modo === 'entrar' ? 'Primeiro acesso? Criar conta' : 'Já tenho conta'}
          </button>
        </form>
      </div>
    </main>
  )
}
