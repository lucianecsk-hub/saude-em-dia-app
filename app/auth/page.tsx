'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Heart, Leaf, Sparkles, Eye, EyeOff } from 'lucide-react'

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  const handleSubmit = async () => {
    setLoading(true)
    setMessage(null)

    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { name } }
        })
        if (error) throw error
        if (data.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            email,
            name,
          })
          setMessage({ type: 'success', text: 'Conta criada! Verifique seu e-mail para confirmar.' })
        }
      } else if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        })
        if (error) throw error
        setMessage({ type: 'success', text: 'E-mail de recuperação enviado! Verifique sua caixa de entrada.' })
      }
    } catch (err: unknown) {
      const error = err as { message?: string }
      const msg = error.message || 'Algo deu errado. Tente novamente.'
      setMessage({ type: 'error', text: msg.includes('Invalid login') ? 'E-mail ou senha incorretos.' : msg })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left - Brand Panel */}
      <div className="lg:w-5/12 bg-gradient-to-br from-sage-600 via-sage-700 to-sage-800 
                      flex flex-col justify-between p-10 lg:p-14 text-white relative overflow-hidden">
        
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white" />
          <div className="absolute -bottom-32 -left-16 w-96 h-96 rounded-full bg-white" />
        </div>
        
        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <span className="font-display text-xl font-semibold tracking-tight">Hashimoto Map</span>
        </div>

        {/* Main message */}
        <div className="relative z-10 my-12 lg:my-0">
          <h1 className="font-display text-4xl lg:text-5xl font-light leading-tight mb-6">
            Sua jornada<br />
            <span className="font-semibold">com Hashimoto</span><br />
            <span className="text-sage-200">vista com clareza.</span>
          </h1>
          <p className="text-sage-100 text-lg leading-relaxed max-w-sm">
            Acompanhe seus sintomas, exames e evolução com empatia — 
            e pela ótica da medicina integrativa.
          </p>
        </div>

        {/* Features */}
        <div className="relative z-10 grid grid-cols-1 gap-4">
          {[
            { icon: Heart, text: 'Registro diário de sintomas com evolução visual' },
            { icon: Sparkles, text: 'Análise integrativa de exames (ferritina mín. 70!)' },
            { icon: Leaf, text: 'Celebra cada dia melhor que ontem' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-3 text-sage-100">
              <div className="w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-sm">{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right - Form Panel */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-12 bg-sage-50">
        <div className="w-full max-w-md">
          
          {/* Header */}
          <div className="mb-8">
            <h2 className="font-display text-3xl font-semibold text-gray-800 mb-2">
              {mode === 'login' ? 'Bem-vinda de volta 🌿' :
               mode === 'register' ? 'Começar agora 🌸' :
               'Recuperar acesso'}
            </h2>
            <p className="text-gray-500 text-sm">
              {mode === 'login' ? 'Continue acompanhando sua evolução' :
               mode === 'register' ? 'Crie sua conta — é gratuito para começar' :
               'Enviaremos um link para seu e-mail'}
            </p>
          </div>

          {/* Message */}
          {message && (
            <div className={`mb-5 p-4 rounded-xl text-sm ${
              message.type === 'success' 
                ? 'bg-sage-100 text-sage-800 border border-sage-200' 
                : 'bg-blush-50 text-blush-800 border border-blush-200'
            }`}>
              {message.text}
            </div>
          )}

          {/* Form */}
          <div className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="label">Como quer ser chamada?</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Seu nome"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>
            )}

            <div>
              <label className="label">E-mail</label>
              <input
                type="email"
                className="input"
                placeholder="seu@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
            </div>

            {mode !== 'forgot' && (
              <div>
                <label className="label">Senha</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="input pr-12"
                    placeholder={mode === 'register' ? 'Mínimo 8 caracteres' : '••••••••'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div className="flex justify-end">
                <button
                  onClick={() => setMode('forgot')}
                  className="text-sm text-sage-600 hover:text-sage-700 hover:underline"
                >
                  Esqueci minha senha
                </button>
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="btn-primary w-full py-3 text-base mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Aguarde...
                </span>
              ) : (
                mode === 'login' ? 'Entrar' :
                mode === 'register' ? 'Criar conta gratuita' :
                'Enviar link de recuperação'
              )}
            </button>
          </div>

          {/* Switch mode */}
          <div className="mt-6 text-center text-sm text-gray-500">
            {mode === 'login' ? (
              <>
                Não tem conta ainda?{' '}
                <button onClick={() => setMode('register')} className="text-sage-600 font-medium hover:underline">
                  Criar gratuitamente
                </button>
              </>
            ) : (
              <>
                Já tem conta?{' '}
                <button onClick={() => setMode('login')} className="text-sage-600 font-medium hover:underline">
                  Entrar
                </button>
              </>
            )}
          </div>

          {/* Empathy footer */}
          <div className="mt-10 p-4 bg-warm-50 rounded-xl border border-warm-100">
            <p className="text-xs text-warm-700 text-center leading-relaxed">
              💛 Hashimoto Map foi criado para quem sabe que a luta é real. 
              Aqui você não está sozinha.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
