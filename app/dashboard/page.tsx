'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { supabase } from '@/lib/supabase'
import { format, subDays, differenceInDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Link from 'next/link'
import { 
  TrendingUp, TrendingDown, Minus, Award, Flame, 
  Plus, ChevronRight, Sun, Moon, Sparkles
} from 'lucide-react'

interface DailyLog {
  date: string
  symptoms: string[]
  energy_level: number
  mood: number
  weight: number | null
}

interface Streak {
  current: number
  best: number
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [recentLogs, setRecentLogs] = useState<DailyLog[]>([])
  const [todayLog, setTodayLog] = useState<DailyLog | null>(null)
  const [streak, setStreak] = useState<Streak>({ current: 0, best: 0 })
  const [greeting, setGreeting] = useState('')
  const [userName, setUserName] = useState('')
  const [loading, setLoading] = useState(true)

  const today = format(new Date(), 'yyyy-MM-dd')

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 12) setGreeting('Bom dia')
    else if (hour < 18) setGreeting('Boa tarde')
    else setGreeting('Boa noite')
  }, [])

  useEffect(() => {
    if (!user) return
    
    const loadData = async () => {
      // Load profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('name')
        .eq('id', user.id)
        .single()
      
      if (profile?.name) setUserName(profile.name.split(' ')[0])

      // Load last 30 days of logs
      const thirtyDaysAgo = format(subDays(new Date(), 30), 'yyyy-MM-dd')
      const { data: logs } = await supabase
        .from('symptom_logs')
        .select('date, symptoms, energy_level, mood, weight')
        .eq('user_id', user.id)
        .gte('date', thirtyDaysAgo)
        .order('date', { ascending: false })

      if (logs) {
        setRecentLogs(logs)
        const todayEntry = logs.find(l => l.date === today)
        if (todayEntry) setTodayLog(todayEntry)
        
        // Calculate streak
        let current = 0
        let best = 0
        let tempStreak = 0
        const logDates = new Set(logs.map(l => l.date))
        
        for (let i = 0; i < 30; i++) {
          const date = format(subDays(new Date(), i), 'yyyy-MM-dd')
          if (logDates.has(date)) {
            tempStreak++
            if (i === 0 || tempStreak > 1) current = tempStreak
          } else {
            if (tempStreak > best) best = tempStreak
            if (i > 0) break
            tempStreak = 0
          }
        }
        if (tempStreak > best) best = tempStreak
        setStreak({ current, best })
      }
      setLoading(false)
    }

    loadData()
  }, [user, today])

  // Calculate 7-day trend
  const last7 = recentLogs.slice(0, 7)
  const prev7 = recentLogs.slice(7, 14)
  
  const avgSymptoms7 = last7.length ? last7.reduce((s, l) => s + l.symptoms.length, 0) / last7.length : 0
  const avgSymptomsP = prev7.length ? prev7.reduce((s, l) => s + l.symptoms.length, 0) / prev7.length : 0
  const trend = avgSymptomsP === 0 ? 0 : ((avgSymptomsP - avgSymptoms7) / avgSymptomsP) * 100

  const avgEnergy = last7.length ? last7.reduce((s, l) => s + l.energy_level, 0) / last7.length : 0

  if (loading) {
    return (
      <div className="p-6 space-y-4 animate-pulse">
        <div className="h-8 bg-gray-200 rounded-xl w-48" />
        <div className="h-40 bg-gray-200 rounded-2xl" />
        <div className="h-32 bg-gray-200 rounded-2xl" />
      </div>
    )
  }

  const dayOfWeek = format(new Date(), 'EEEE', { locale: ptBR })
  const dateStr = format(new Date(), "d 'de' MMMM", { locale: ptBR })

  return (
    <div className="max-w-lg mx-auto px-4 pt-8 pb-4 animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 text-gray-400 text-xs mb-1 capitalize">
          {new Date().getHours() < 18 ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
          <span>{dayOfWeek}, {dateStr}</span>
        </div>
        <h1 className="font-display text-2xl font-semibold text-gray-800">
          {greeting}{userName ? `, ${userName}` : ''} 🌿
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {todayLog 
            ? 'Seu registro de hoje já está salvo 💚'
            : 'Como você está se sentindo hoje?'}
        </p>
      </div>

      {/* Today CTA */}
      {!todayLog && (
        <Link href="/dashboard/sintomas/hoje">
          <div className="bg-gradient-to-r from-sage-600 to-sage-500 rounded-2xl p-5 mb-5 
                          flex items-center justify-between text-white shadow-lg shadow-sage-200
                          hover:shadow-xl hover:shadow-sage-300 transition-all duration-200 active:scale-98">
            <div>
              <p className="font-semibold text-lg">Registrar hoje</p>
              <p className="text-sage-100 text-sm mt-0.5">Leva menos de 2 minutos</p>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Plus className="w-6 h-6" />
            </div>
          </div>
        </Link>
      )}

      {/* Evolution Card */}
      <div className="card mb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-gray-800">Sua evolução</h2>
            <p className="text-xs text-gray-400">Últimos 7 dias vs semana anterior</p>
          </div>
          <Link href="/dashboard/evolucao" className="btn-ghost text-xs py-1 px-2">
            Ver tudo <ChevronRight className="w-3 h-3 inline" />
          </Link>
        </div>

        {/* Trend indicator */}
        <div className="flex items-center gap-4 mb-5">
          <div className={`flex items-center gap-2 px-4 py-3 rounded-xl flex-1 ${
            trend > 5 ? 'bg-sage-50 text-sage-700' : 
            trend < -5 ? 'bg-blush-50 text-blush-700' : 
            'bg-gray-50 text-gray-600'
          }`}>
            {trend > 5 ? <TrendingDown className="w-5 h-5 text-sage-600" /> :
             trend < -5 ? <TrendingUp className="w-5 h-5 text-blush-500" /> :
             <Minus className="w-5 h-5 text-gray-400" />}
            <div>
              <p className="font-semibold text-base">
                {Math.abs(trend) < 5 ? 'Estável' :
                 trend > 0 ? `${trend.toFixed(0)}% menos sintomas` :
                 `${Math.abs(trend).toFixed(0)}% mais sintomas`}
              </p>
              <p className="text-xs opacity-70">
                {trend > 5 ? '🎉 Você está melhorando!' :
                 trend < -5 ? 'Cuide-se com carinho 💙' :
                 'Sem mudanças significativas'}
              </p>
            </div>
          </div>
        </div>

        {/* Mini bar chart - last 7 days */}
        <div>
          <p className="text-xs text-gray-400 mb-2">Sintomas por dia (últimos 7 dias)</p>
          <div className="flex items-end gap-1.5 h-16">
            {Array.from({ length: 7 }, (_, i) => {
              const date = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd')
              const log = recentLogs.find(l => l.date === date)
              const count = log?.symptoms.length ?? null
              const maxCount = Math.max(...recentLogs.slice(0, 7).map(l => l.symptoms.length), 1)
              const isToday = i === 6
              const dayLabel = format(subDays(new Date(), 6 - i), 'EEE', { locale: ptBR }).slice(0, 3)
              
              return (
                <div key={date} className="flex-1 flex flex-col items-center gap-1">
                  {count !== null ? (
                    <div 
                      className={`w-full rounded-t-md transition-all duration-500 ${
                        isToday ? 'bg-sage-500' : 'bg-sage-200'
                      }`}
                      style={{ height: `${(count / maxCount) * 48}px`, minHeight: '4px' }}
                    />
                  ) : (
                    <div className="w-full rounded-t-md bg-gray-100 border border-dashed border-gray-200" 
                         style={{ height: '4px' }} />
                  )}
                  <span className={`text-xs ${isToday ? 'text-sage-600 font-semibold' : 'text-gray-400'}`}>
                    {dayLabel}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {/* Streak */}
        <div className="card p-4 text-center">
          <div className="flex justify-center mb-1">
            <Flame className={`w-5 h-5 ${streak.current > 0 ? 'text-orange-400' : 'text-gray-300'}`} />
          </div>
          <p className="font-display text-2xl font-semibold text-gray-800">{streak.current}</p>
          <p className="text-xs text-gray-400">dias seguidos</p>
        </div>
        
        {/* Energy avg */}
        <div className="card p-4 text-center">
          <div className="flex justify-center mb-1">
            <Sparkles className="w-5 h-5 text-warm-400" />
          </div>
          <p className="font-display text-2xl font-semibold text-gray-800">
            {avgEnergy > 0 ? avgEnergy.toFixed(1) : '—'}
          </p>
          <p className="text-xs text-gray-400">energia média</p>
        </div>

        {/* Best streak */}
        <div className="card p-4 text-center">
          <div className="flex justify-center mb-1">
            <Award className="w-5 h-5 text-mist-400" />
          </div>
          <p className="font-display text-2xl font-semibold text-gray-800">{streak.best}</p>
          <p className="text-xs text-gray-400">melhor sequência</p>
        </div>
      </div>

      {/* Today's summary if logged */}
      {todayLog && (
        <div className="card mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-700">Hoje</h3>
            <Link href="/dashboard/sintomas/hoje" className="text-xs text-sage-600 hover:underline">
              Editar
            </Link>
          </div>
          <div className="flex items-center gap-4 mb-3">
            <div className="text-center">
              <p className="text-2xl font-display font-semibold text-gray-800">{todayLog.energy_level}</p>
              <p className="text-xs text-gray-400">energia</p>
            </div>
            <div className="w-px h-8 bg-gray-100" />
            <div className="text-center">
              <p className="text-2xl font-display font-semibold text-gray-800">{todayLog.mood}</p>
              <p className="text-xs text-gray-400">humor</p>
            </div>
            <div className="w-px h-8 bg-gray-100" />
            <div className="text-center">
              <p className="text-2xl font-display font-semibold text-gray-800">{todayLog.symptoms.length}</p>
              <p className="text-xs text-gray-400">sintomas</p>
            </div>
            {todayLog.weight && (
              <>
                <div className="w-px h-8 bg-gray-100" />
                <div className="text-center">
                  <p className="text-2xl font-display font-semibold text-gray-800">{todayLog.weight}</p>
                  <p className="text-xs text-gray-400">kg</p>
                </div>
              </>
            )}
          </div>
          {todayLog.symptoms.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {todayLog.symptoms.slice(0, 4).map(s => (
                <span key={s} className="badge bg-blush-50 text-blush-600 text-xs">{s}</span>
              ))}
              {todayLog.symptoms.length > 4 && (
                <span className="badge bg-gray-100 text-gray-500 text-xs">+{todayLog.symptoms.length - 4}</span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Quick access */}
      <div className="grid grid-cols-2 gap-3">
        <Link href="/dashboard/exames">
          <div className="card-hover p-4">
            <p className="text-2xl mb-2">🧪</p>
            <p className="font-semibold text-gray-700 text-sm">Meus Exames</p>
            <p className="text-xs text-gray-400 mt-0.5">Análise integrativa</p>
          </div>
        </Link>
        <Link href="/dashboard/alimentacao">
          <div className="card-hover p-4">
            <p className="text-2xl mb-2">🥗</p>
            <p className="font-semibold text-gray-700 text-sm">Alimentação</p>
            <p className="text-xs text-gray-400 mt-0.5">Anti-inflamatória</p>
          </div>
        </Link>
      </div>

      {/* Empathy note */}
      {!todayLog && recentLogs.length === 0 && (
        <div className="mt-5 p-5 bg-gradient-to-br from-warm-50 to-sage-50 rounded-2xl border border-warm-100">
          <p className="font-display text-lg text-gray-700 mb-2">
            "Cada dia registrado é um passo em direção ao entendimento."
          </p>
          <p className="text-sm text-gray-500">
            Começar é o mais importante. Seus dados vão contar uma história de cura. 🌱
          </p>
        </div>
      )}
    </div>
  )
}
