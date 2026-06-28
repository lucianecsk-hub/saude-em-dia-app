'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { supabase } from '@/lib/supabase'
import { EXAM_REFERENCES, getExamStatus, ExamKey } from '@/lib/symptoms'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Plus, Info, TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp } from 'lucide-react'

interface Exam {
  id: string
  date: string
  exam_type: string
  value: number
  unit: string
  notes: string | null
}

export default function ExamsPage() {
  const { user } = useAuth()
  const [exams, setExams] = useState<Exam[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [expandedType, setExpandedType] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  
  // Form state
  const [formType, setFormType] = useState<ExamKey>('TSH')
  const [formValue, setFormValue] = useState('')
  const [formDate, setFormDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [formNotes, setFormNotes] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user) return
    supabase
      .from('exams')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .then(({ data }) => {
        setExams(data || [])
        setLoading(false)
      })
  }, [user])

  const handleSave = async () => {
    if (!user || !formValue) return
    setSaving(true)
    const ref = EXAM_REFERENCES[formType]
    const { data } = await supabase.from('exams').insert({
      user_id: user.id,
      date: formDate,
      exam_type: formType,
      value: parseFloat(formValue),
      unit: ref.unit,
      notes: formNotes || null,
    }).select().single()
    if (data) setExams(prev => [data, ...prev])
    setFormValue('')
    setFormNotes('')
    setShowAdd(false)
    setSaving(false)
  }

  // Group exams by type, get latest per type
  const examTypes = Array.from(new Set(exams.map(e => e.exam_type))) as ExamKey[]
  const latestByType = examTypes.reduce((acc, type) => {
    acc[type] = exams.filter(e => e.exam_type === type).sort((a, b) => b.date.localeCompare(a.date))
    return acc
  }, {} as Record<string, Exam[]>)

  const getStatusColors = (status: ReturnType<typeof getExamStatus>) => {
    switch (status) {
      case 'good': return { bg: 'bg-sage-50', border: 'border-sage-200', text: 'text-sage-700', badge: 'badge-good', label: 'Ótimo' }
      case 'warn': return { bg: 'bg-warm-50', border: 'border-warm-200', text: 'text-warm-700', badge: 'badge-warn', label: 'Atenção' }
      case 'alert': return { bg: 'bg-blush-50', border: 'border-blush-200', text: 'text-blush-700', badge: 'badge-alert', label: 'Fora do ideal' }
      case 'conventional': return { bg: 'bg-mist-50', border: 'border-mist-200', text: 'text-mist-700', badge: 'bg-mist-100 text-mist-700', label: 'Ok (convencional)' }
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 pt-10 pb-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold text-gray-800">Meus Exames</h1>
          <p className="text-sm text-gray-500 mt-0.5">Análise pela ótica integrativa</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="btn-primary flex items-center gap-1.5">
          <Plus className="w-4 h-4" />
          Adicionar
        </button>
      </div>

      {/* Integrative disclaimer */}
      <div className="flex items-start gap-3 p-3 bg-mist-50 rounded-xl border border-mist-100 mb-5">
        <Info className="w-4 h-4 text-mist-500 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-mist-700 leading-relaxed">
          Os valores de referência usados aqui são os da <strong>medicina integrativa/funcional</strong>, 
          que podem ser diferentes do laudo do laboratório. Ex: ferritina mínima para mulher = <strong>70 ng/mL</strong>.
        </p>
      </div>

      {/* Add exam form */}
      {showAdd && (
        <div className="card mb-5 animate-slide-up">
          <h3 className="font-semibold text-gray-700 mb-4">Novo resultado</h3>
          <div className="space-y-3">
            <div>
              <label className="label">Exame</label>
              <select
                value={formType}
                onChange={e => setFormType(e.target.value as ExamKey)}
                className="input"
              >
                {Object.entries(EXAM_REFERENCES).map(([key, ref]) => (
                  <option key={key} value={key}>{ref.name} ({ref.unit})</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Valor</label>
                <input
                  type="number"
                  step="0.01"
                  value={formValue}
                  onChange={e => setFormValue(e.target.value)}
                  placeholder={formType === 'TSH' ? 'Ex: 2.8' : 'Valor'}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Data do exame</label>
                <input type="date" value={formDate} onChange={e => setFormDate(e.target.value)} className="input" />
              </div>
            </div>

            {/* Quick reference */}
            {formType && EXAM_REFERENCES[formType] && (
              <div className="p-3 bg-sage-50 rounded-xl text-xs text-sage-700">
                <p className="font-medium mb-1">{EXAM_REFERENCES[formType].name}</p>
                <p>Integrativo: {EXAM_REFERENCES[formType].integrative.min} – {EXAM_REFERENCES[formType].integrative.max} {EXAM_REFERENCES[formType].unit}</p>
                <p className="text-sage-500 mt-1">{EXAM_REFERENCES[formType].description}</p>
              </div>
            )}

            <div>
              <label className="label">Observações (opcional)</label>
              <input type="text" value={formNotes} onChange={e => setFormNotes(e.target.value)} className="input" placeholder="Ex: em uso de levotiroxina 50mcg" />
            </div>

            <div className="flex gap-2 pt-1">
              <button onClick={() => setShowAdd(false)} className="btn-secondary flex-1">Cancelar</button>
              <button onClick={handleSave} disabled={saving || !formValue} className="btn-primary flex-1 disabled:opacity-60">
                {saving ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exams by type */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : examTypes.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-4">🧪</p>
          <p className="font-display text-lg text-gray-600 mb-2">Nenhum exame ainda</p>
          <p className="text-sm text-gray-400">Adicione seus resultados para receber análise integrativa personalizada.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {examTypes.map(type => {
            const ref = EXAM_REFERENCES[type]
            if (!ref) return null
            const history = latestByType[type]
            const latest = history[0]
            const status = getExamStatus(type, latest.value)
            const colors = getStatusColors(status)
            const prev = history[1]
            const trend = prev ? latest.value - prev.value : null
            const isExpanded = expandedType === type

            const trendIcon = trend === null ? null :
              Math.abs(trend) < 0.01 * latest.value ? <Minus className="w-3 h-3" /> :
              ref.trend === 'lower_better' 
                ? (trend < 0 ? <TrendingDown className="w-3 h-3 text-sage-500" /> : <TrendingUp className="w-3 h-3 text-blush-500" />)
                : (trend > 0 ? <TrendingUp className="w-3 h-3 text-sage-500" /> : <TrendingDown className="w-3 h-3 text-blush-500" />)

            return (
              <div key={type} className={`rounded-2xl border ${colors.border} ${colors.bg} overflow-hidden`}>
                <button
                  onClick={() => setExpandedType(isExpanded ? null : type)}
                  className="w-full p-4 flex items-center gap-3 text-left"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-gray-800 text-sm">{ref.name}</p>
                      <span className={`badge ${colors.badge} text-xs`}>{colors.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`font-display text-2xl font-light ${colors.text}`}>
                        {latest.value}
                      </span>
                      <span className="text-xs text-gray-400">{ref.unit}</span>
                      {trendIcon && (
                        <div className="flex items-center gap-0.5">
                          {trendIcon}
                          <span className="text-xs text-gray-400">
                            {Math.abs(trend!).toFixed(2)}
                          </span>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {format(new Date(latest.date + 'T12:00:00'), "d MMM yyyy", { locale: ptBR })}
                    </p>
                  </div>

                  {/* Mini range bar */}
                  <div className="w-20">
                    <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="absolute inset-0 flex">
                        <div className="bg-blush-200" style={{ width: `${(ref.integrative.min / ref.integrative.max) * 60}%` }} />
                        <div className="bg-sage-200 flex-1" />
                        <div className="bg-blush-200 w-8" />
                      </div>
                      <div
                        className={`absolute top-0 h-full w-1.5 rounded-full ${
                          status === 'good' ? 'bg-sage-600' : status === 'alert' ? 'bg-blush-500' : 'bg-warm-400'
                        }`}
                        style={{
                          left: `${Math.max(2, Math.min(92, ((latest.value - ref.integrative.min * 0.5) / (ref.integrative.max * 1.5 - ref.integrative.min * 0.5)) * 100))}%`
                        }}
                      />
                    </div>
                    <div className="flex justify-between mt-0.5">
                      <span className="text-xs text-gray-300">{ref.integrative.min}</span>
                      <span className="text-xs text-gray-300">{ref.integrative.max}</span>
                    </div>
                  </div>

                  {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-gray-100 pt-3 space-y-3 animate-fade-in">
                    <p className="text-xs text-gray-600 leading-relaxed">{ref.description}</p>
                    
                    {ref.key_insight && (
                      <div className="p-2.5 bg-white rounded-xl border border-sage-200">
                        <p className="text-xs font-semibold text-sage-700">💡 {ref.key_insight}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 bg-white rounded-xl">
                        <p className="text-gray-400">Ref. Convencional</p>
                        <p className="font-medium text-gray-600">{ref.conventional.min} – {ref.conventional.max} {ref.unit}</p>
                      </div>
                      <div className="p-2 bg-sage-50 rounded-xl">
                        <p className="text-sage-500">Ref. Integrativa</p>
                        <p className="font-semibold text-sage-700">{ref.integrative.min} – {ref.integrative.max} {ref.unit}</p>
                      </div>
                    </div>

                    {history.length > 1 && (
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-2">Histórico</p>
                        <div className="space-y-1.5">
                          {history.slice(0, 5).map((exam, i) => (
                            <div key={exam.id} className="flex items-center justify-between">
                              <span className="text-xs text-gray-400">
                                {format(new Date(exam.date + 'T12:00:00'), "d MMM yy", { locale: ptBR })}
                              </span>
                              <span className={`text-xs font-medium ${i === 0 ? colors.text : 'text-gray-500'}`}>
                                {exam.value} {ref.unit}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
