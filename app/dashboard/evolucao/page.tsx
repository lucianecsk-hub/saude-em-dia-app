'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { supabase } from '@/lib/supabase'
import { format, subDays, eachDayOfInterval } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, ReferenceLine, Area, AreaChart
} from 'recharts'
import { TrendingUp, TrendingDown, Minus, Award } from 'lucide-react'

export default function EvolutionPage() {
  const { user } = useAuth()
  const [logs, setLogs] = useState<any[]>([])
  const [period, setPeriod] = useState<7 | 30 | 90>(30)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const from = format(subDays(new Date(), 90), 'yyyy-MM-dd')
    supabase
      .from('symptom_logs')
      .select('date, symptoms, energy_level, mood, weight')
      .eq('user_id', user.id)
      .gte('date', from)
      .order('date', { ascending: true })
      .then(({ data }) => {
        setLogs(data || [])
        setLoading(false)
      })
  }, [user])

  const filteredDays = eachDayOfInterval({
    start: subDays(new Date(), period - 1),
    end: new Date(),
  })

  const chartData = filteredDays.map(day => {
    const dateStr = format(day, 'yyyy-MM-dd')
    const log = logs.find(l => l.date === dateStr)
    return {
      date: dateStr,
      label: format(day, 'd/M'),
      labelShort: format(day, 'd', { locale: ptBR }),
      symptoms: log?.symptoms?.length ?? null,
      energy: log?.energy_level ?? null,
      mood: log?.mood ?? null,
      weight: log?.weight ?? null,
      logged: !!log,
    }
  })

  const loggedDays = chartData.filter(d => d.logged)
  const avgSymptoms = loggedDays.length ? loggedDays.reduce((s, d) => s + (d.symptoms ?? 0), 0) / loggedDays.length : 0
  const avgEnergy = loggedDays.length ? loggedDays.reduce((s, d) => s + (d.energy ?? 0), 0) / loggedDays.length : 0
  
  // Best day (fewest symptoms + most energy)
  const bestDay = loggedDays.reduce((best, day) => {
    if (!best) return day
    const score = (10 - (day.symptoms ?? 10)) + (day.energy ?? 0)
    const bestScore = (10 - (best.symptoms ?? 10)) + (best.energy ?? 0)
    return score > bestScore ? day : best
  }, loggedDays[0] || null)

  // Symptom trend (first half vs second half)
  const half = Math.floor(loggedDays.length / 2)
  const firstHalf = loggedDays.slice(0, half)
  const secondHalf = loggedDays.slice(half)
  const avgFirst = firstHalf.length ? firstHalf.reduce((s, d) => s + (d.symptoms ?? 0), 0) / firstHalf.length : 0
  const avgSecond = secondHalf.length ? secondHalf.reduce((s, d) => s + (d.symptoms ?? 0), 0) / secondHalf.length : 0
  const improvingSymptoms = avgSecond < avgFirst
  const trendPct = avgFirst ? ((avgFirst - avgSecond) / avgFirst * 100) : 0

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null
    const d = payload[0]?.payload
    if (!d?.logged) return null
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-3 text-xs">
        <p className="font-medium text-gray-700 mb-1">{format(new Date(d.date + 'T12:00'), "d 'de' MMM", { locale: ptBR })}</p>
        {d.symptoms !== null && <p className="text-blush-600">Sintomas: {d.symptoms}</p>}
        {d.energy !== null && <p className="text-sage-600">Energia: {d.energy}/10</p>}
        {d.mood !== null && <p className="text-mist-600">Humor: {d.mood}/10</p>}
        {d.weight !== null && <p className="text-warm-600">Peso: {d.weight}kg</p>}
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto px-4 pt-10 pb-4 animate-fade-in">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-gray-800">Sua Evolução</h1>
        <p className="text-sm text-gray-500 mt-0.5">Cada dado conta a história da sua melhora</p>
      </div>

      {/* Period selector */}
      <div className="flex gap-2 mb-5">
        {([7, 30, 90] as const).map(p => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              period === p ? 'bg-sage-600 text-white shadow-sm' : 'bg-white text-gray-500 border border-gray-200'
            }`}
          >
            {p} dias
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-40 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : loggedDays.length < 2 ? (
        <div className="text-center py-16">
          <p className="text-5xl mb-4">📊</p>
          <p className="font-display text-lg text-gray-600 mb-2">Dados insuficientes</p>
          <p className="text-sm text-gray-400">Registre pelo menos 2 dias para ver gráficos de evolução.</p>
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-3 mb-5">
            <div className="card p-3 text-center">
              <p className="text-2xl font-display font-semibold text-gray-800">{loggedDays.length}</p>
              <p className="text-xs text-gray-400">dias registrados</p>
            </div>
            <div className="card p-3 text-center">
              <p className="text-2xl font-display font-semibold text-gray-800">{avgSymptoms.toFixed(1)}</p>
              <p className="text-xs text-gray-400">sintomas/dia</p>
            </div>
            <div className="card p-3 text-center">
              <p className="text-2xl font-display font-semibold text-gray-800">{avgEnergy.toFixed(1)}</p>
              <p className="text-xs text-gray-400">energia média</p>
            </div>
          </div>

          {/* Trend banner */}
          {loggedDays.length >= 4 && (
            <div className={`flex items-center gap-4 p-4 rounded-2xl mb-5 ${
              improvingSymptoms ? 'bg-sage-50 border border-sage-100' : 'bg-blush-50 border border-blush-100'
            }`}>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                improvingSymptoms ? 'bg-sage-100' : 'bg-blush-100'
              }`}>
                {improvingSymptoms 
                  ? <TrendingDown className="w-6 h-6 text-sage-600" />
                  : <TrendingUp className="w-6 h-6 text-blush-500" />}
              </div>
              <div>
                <p className="font-semibold text-gray-800">
                  {improvingSymptoms ? `${trendPct.toFixed(0)}% menos sintomas 🎉` : `${Math.abs(trendPct).toFixed(0)}% mais sintomas`}
                </p>
                <p className="text-xs text-gray-500">
                  {improvingSymptoms 
                    ? 'Sua segunda metade do período foi melhor que a primeira!'
                    : 'Período difícil — cada dado é aprendizado para o seu médico integrador.'}
                </p>
              </div>
            </div>
          )}

          {/* Best day */}
          {bestDay && (
            <div className="flex items-center gap-3 p-3 bg-warm-50 rounded-xl border border-warm-100 mb-5">
              <Award className="w-5 h-5 text-warm-500 flex-shrink-0" />
              <p className="text-sm text-warm-700">
                <strong>Melhor dia:</strong>{' '}
                {format(new Date(bestDay.date + 'T12:00'), "d 'de' MMMM", { locale: ptBR })} —{' '}
                {bestDay.symptoms} sintomas, energia {bestDay.energy}/10
              </p>
            </div>
          )}

          {/* Symptoms chart */}
          <div className="card mb-4">
            <h3 className="font-semibold text-gray-700 mb-1">Sintomas por dia</h3>
            <p className="text-xs text-gray-400 mb-4">Barras mais baixas = melhor</p>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis 
                  dataKey="label" 
                  tick={{ fontSize: 10, fill: '#9ca3af' }} 
                  tickLine={false}
                  interval={period === 7 ? 0 : period === 30 ? 4 : 13}
                />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={avgSymptoms} stroke="#5a8560" strokeDasharray="4 2" strokeWidth={1.5} />
                <Bar dataKey="symptoms" fill="#ed8080" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Energy chart */}
          <div className="card mb-4">
            <h3 className="font-semibold text-gray-700 mb-1">Nível de energia</h3>
            <p className="text-xs text-gray-400 mb-4">Escala de 1 a 10</p>
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5a8560" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#5a8560" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis 
                  dataKey="label" 
                  tick={{ fontSize: 10, fill: '#9ca3af' }} 
                  tickLine={false}
                  interval={period === 7 ? 0 : period === 30 ? 4 : 13}
                />
                <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="energy" stroke="#5a8560" strokeWidth={2.5} fill="url(#energyGrad)" connectNulls />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Weight chart (if data available) */}
          {loggedDays.some(d => d.weight !== null) && (
            <div className="card mb-4">
              <h3 className="font-semibold text-gray-700 mb-1">Evolução do peso</h3>
              <p className="text-xs text-gray-400 mb-4">Variações de peso podem refletir inflamação</p>
              <ResponsiveContainer width="100%" height={140}>
                <LineChart data={chartData.filter(d => d.weight !== null)} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} domain={['auto', 'auto']} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="weight" stroke="#d19f4d" strokeWidth={2.5} dot={{ r: 3, fill: '#d19f4d' }} connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Empathy message */}
          <div className="p-5 bg-gradient-to-br from-sage-50 to-mist-50 rounded-2xl border border-sage-100 mt-2">
            <p className="font-display text-base text-gray-700 mb-1">Você é mais que seus números 💙</p>
            <p className="text-xs text-gray-500 leading-relaxed">
              Hashimoto é uma jornada não-linear. Dias ruins fazem parte — 
              o que importa é a tendência ao longo do tempo. Continue registrando!
            </p>
          </div>
        </>
      )}
    </div>
  )
}
