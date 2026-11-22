'use client'

import { ReactNode } from 'react'
import { AlertTriangle, ArrowDown, ArrowUp, CheckCircle2, Circle, XCircle } from 'lucide-react'

export function Campo({ rotulo, children, className = '' }: { rotulo: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{rotulo}</span>
      {children}
    </label>
  )
}

export function Erro({ msg }: { msg: string | null }) {
  if (!msg) return null
  return (
    <div role="alert" className="flex items-start gap-2 rounded-xl border border-bad/40 bg-red-50 p-3 text-bad text-base font-medium">
      <XCircle className="w-5 h-5 mt-0.5 shrink-0" /> <span>{msg}</span>
    </div>
  )
}

export function Carregando({ texto = 'Carregando...' }: { texto?: string }) {
  return <p className="text-ink-soft py-6 text-center">{texto}</p>
}

export function Vazio({ texto }: { texto: string }) {
  return <p className="text-ink-soft py-4 text-center border border-dashed border-brand-line rounded-xl">{texto}</p>
}

type Tipo = 'ok' | 'atencao' | 'ruim' | 'neutro' | 'abaixo' | 'acima'
const ESTILO: Record<Tipo, string> = {
  ok: 'bg-green-50 text-ok border border-ok/30',
  atencao: 'bg-amber-50 text-warn border border-warn/30',
  ruim: 'bg-red-50 text-bad border border-bad/30',
  abaixo: 'bg-red-50 text-bad border border-bad/30',
  acima: 'bg-amber-50 text-warn border border-warn/30',
  neutro: 'bg-brand-light text-ink border border-brand-line',
}
// Sempre ícone + texto: não depende só da cor.
export function Chip({ tipo, children }: { tipo: Tipo; children: ReactNode }) {
  const Icone = tipo === 'ok' ? CheckCircle2 : tipo === 'atencao' ? AlertTriangle
    : tipo === 'ruim' ? XCircle : tipo === 'abaixo' ? ArrowDown : tipo === 'acima' ? ArrowUp : Circle
  return <span className={`badge ${ESTILO[tipo]}`}><Icone className="w-4 h-4" aria-hidden />{children}</span>
}

export const tipoResultado = (r: string): Tipo =>
  r === 'funcionou' ? 'ok' : r === 'parcial' ? 'atencao' : r === 'nao_funcionou' ? 'ruim' : 'neutro'

export function confirmarRemocao(o_que: string): boolean {
  return window.confirm(`Remover ${o_que}? Isso não pode ser desfeito.`)
}
