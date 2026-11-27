'use client'

import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function CampoSenha({ rotulo, valor, aoMudar, nova = false }: {
  rotulo: string; valor: string; aoMudar: (v: string) => void; nova?: boolean
}) {
  const id = useId()
  const [visivel, setVisivel] = useState(false)
  return (
    <div>
      <label className="label" htmlFor={id}>{rotulo}</label>
      <div className="relative">
        <input id={id} className="input pr-12" type={visivel ? 'text' : 'password'} required minLength={nova ? 8 : undefined}
          autoComplete={nova ? 'new-password' : 'current-password'} autoCapitalize="none" spellCheck={false}
          value={valor} onChange={e => aoMudar(e.target.value)} />
        <button type="button" onClick={() => setVisivel(!visivel)}
          aria-label={visivel ? 'Esconder senha' : 'Mostrar senha'} aria-pressed={visivel}
          className="absolute right-0 top-0 h-full w-12 flex items-center justify-center rounded-xl text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">
          {visivel ? <EyeOff className="w-5 h-5" aria-hidden /> : <Eye className="w-5 h-5" aria-hidden />}
        </button>
      </div>
    </div>
  )
}
