'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Carregando, Erro } from '@/components/Ui'
import CampoSenha from '@/components/CampoSenha'

export default function NovaSenha() {
  const router = useRouter()
  const [estado, setEstado] = useState<'verificando' | 'pronto' | 'invalido'>('verificando')
  const [senha, setSenha] = useState('')
  const [repetir, setRepetir] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  // O link do e-mail abre esta página já com uma sessão temporária.
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) setEstado('pronto')
    })
    supabase.auth.getSession().then(({ data }) => setEstado(data.session ? 'pronto' : 'invalido'))
    return () => subscription.unsubscribe()
  }, [])

  async function salvar(e: React.FormEvent) {
    e.preventDefault(); setErro(null)
    if (senha !== repetir) { setErro('As duas senhas não são iguais.'); return }
    setEnviando(true)
    const { error } = await supabase.auth.updateUser({ password: senha })
    setEnviando(false)
    if (error) setErro(error.message.includes('different from the old') ? 'Escolha uma senha diferente da anterior.' : error.message)
    else router.replace('/pacientes')
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md card space-y-4">
        <h1 className="h-section">Criar nova senha</h1>
        {estado === 'verificando' && <Carregando />}
        {estado === 'invalido' && (
          <>
            <Erro msg="Este link expirou ou já foi usado. Peça um novo em “Esqueci minha senha”." />
            <Link href="/auth" className="btn-primary w-full">Voltar</Link>
          </>
        )}
        {estado === 'pronto' && (
          <form onSubmit={salvar} className="space-y-4">
            <Erro msg={erro} />
            <CampoSenha rotulo="Nova senha (mínimo 8 caracteres)" valor={senha} aoMudar={setSenha} nova />
            <CampoSenha rotulo="Repita a nova senha" valor={repetir} aoMudar={setRepetir} nova />
            <button className="btn-primary w-full" disabled={enviando}>{enviando ? 'Aguarde...' : 'Salvar nova senha'}</button>
          </form>
        )}
      </div>
    </main>
  )
}
