'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { supabase } from '@/lib/supabase'
import { format, subDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Link from 'next/link'
import { Plus, Calendar } from 'lucide-react'
import { SYMPTOMS } from '@/lib/symptoms'

export default function SymptomsPage() {
  const { user } = useAuth()
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const today = format(new Date(), 'yyyy-MM-dd')

  useEffect(() => {
    if (!user) return
    const from = format(subDays(new Date(), 30), 'yyyy-MM-dd')
    supabase
      .from('symptom_logs')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', from)
      .order('date', { ascending: false })
      .then(({ data }) => {
        setLogs(data || [])
        setLoading(false)
      })
  }, [user])

  const todayLogged = logs.some(l => l.date === today)

  return (
    <div className="max-w-lg mx-auto px-4 pt-10 pb-4 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold text-gray-800">Sintomas</h1>
          <p className="text-sm text-gray-500">Últimos 30 dias</p>
        </div>
        <Link href="/dashboard/sintomas/hoje">
          <button className="btn-primary flex items-center gap-1.5">
            <Plus className="w-4 h-4" />
            {todayLogged ? 'Editar hoje' : 'Registrar hoje'}
          </button>
        </Link>
      </div>

      {!todayLogged && (
        <Link href="/dashboard/sintomas/hoje">
          <div className="bg-gradient-to-r from-sage-500 to-sage-600 rounded-2xl p-4 mb-5 text-white flex items-center gap-3">
            <Calendar className="w-8 h-8 text-sage-200 flex-shrink-0" />
            <div>
              <p className="font-semibold">Registrar {format(new Date(), "d 'de' MMMM", { locale: ptBR })}</p>
              <p className="text-sage-100 text-sm">Você ainda não registrou hoje</p>
            </div>
          </div>
        </Link>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : logs.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-5xl mb-4">📋</p>
          <p className="font-display text-lg text-gray-600 mb-2">Nenhum registro ainda</p>
          <p className="text-sm text-gray-400">Comece registrando como você se sente hoje.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {logs.map(log => {
            const isToday = log.date === today
            const dateLabel = isToday ? 'Hoje' : format(new Date(log.date + 'T12:00'), "EEEE, d 'de' MMMM", { locale: ptBR })
            
            return (
              <Link key={log.id} href="/dashboard/sintomas/hoje">
                <div className={`card hover:shadow-md transition-all cursor-pointer ${isToday ? 'border-sage-200 bg-sage-50/50' : ''}`}>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className={`text-sm font-semibold capitalize ${isToday ? 'text-sage-700' : 'text-gray-700'}`}>{dateLabel}</p>
                    </div>
                    <div className="flex gap-3 text-xs text-gray-400">
                      <span>⚡ {log.energy_level}/10</span>
                      <span>💆 {log.mood}/10</span>
                      {log.weight && <span>⚖️ {log.weight}kg</span>}
                    </div>
                  </div>
                  
                  {log.symptoms.length === 0 ? (
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🌟</span>
                      <span className="text-sm text-sage-600 font-medium">Sem sintomas — dia incrível!</span>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {log.symptoms.slice(0, 5).map((id: string) => {
                        const sym = SYMPTOMS.find(s => s.id === id)
                        return sym ? (
                          <span key={id} className="badge bg-blush-50 text-blush-600 text-xs">
                            {sym.icon} {sym.label}
                          </span>
                        ) : null
                      })}
                      {log.symptoms.length > 5 && (
                        <span className="badge bg-gray-100 text-gray-500 text-xs">
                          +{log.symptoms.length - 5} mais
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
