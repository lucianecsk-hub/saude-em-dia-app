'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { HeartPulse, LogOut } from 'lucide-react'
import { AuthProvider, useAuth } from '@/lib/auth-context'

function Estrutura({ children }: { children: React.ReactNode }) {
  const { user, loading, signOut } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) router.replace('/auth')
  }, [loading, user, router])

  if (loading || !user) {
    return <p className="p-10 text-center text-ink-soft">Carregando...</p>
  }

  return (
    <div className="min-h-screen">
      <header className="no-print sticky top-0 z-30 bg-white border-b border-brand-line">
        <div className="max-w-5xl mx-auto flex items-center justify-between px-4 h-14">
          <Link href="/pacientes" className="flex items-center gap-2 font-bold text-lg text-brand">
            <HeartPulse className="w-6 h-6" aria-hidden /> Saúde em Dia
          </Link>
          <button className="btn-ghost" onClick={async () => { await signOut(); router.replace('/auth') }}>
            <LogOut className="w-5 h-5" aria-hidden /> Sair
          </button>
        </div>
      </header>
      <main className="max-w-5xl mx-auto p-4 pb-16">{children}</main>
    </div>
  )
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AuthProvider><Estrutura>{children}</Estrutura></AuthProvider>
}
