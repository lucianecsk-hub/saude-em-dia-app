'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/lib/auth-context'
import { supabase } from '@/lib/supabase'
import { SYMPTOMS, SYMPTOM_CATEGORIES } from '@/lib/symptoms'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useRouter } from 'next/navigation'
import { ChevronLeft, Camera, Scale, CheckCircle2, ZapOff } from 'lucide-react'
import Image from 'next/image'

type Step = 'symptoms' | 'vitals' | 'weight' | 'meal' | 'notes' | 'done'

export default function TodayPage() {
  const { user } = useAuth()
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  const [step, setStep] = useState<Step>('symptoms')
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [energyLevel, setEnergyLevel] = useState(5)
  const [mood, setMood] = useState(5)
  const [weight, setWeight] = useState('')
  const [notes, setNotes] = useState('')
  const [mealPhotoUrl, setMealPhotoUrl] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [existingLog, setExistingLog] = useState<string | null>(null)

  const today = format(new Date(), 'yyyy-MM-dd')
  const todayLabel = format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })

  useEffect(() => {
    if (!user) return
    supabase
      .from('symptom_logs')
      .select('id, symptoms, energy_level, mood, weight, notes, meal_photo_url')
      .eq('user_id', user.id)
      .eq('date', today)
      .single()
      .then(({ data }) => {
        if (data) {
          setExistingLog(data.id)
          setSelectedSymptoms(data.symptoms || [])
          setEnergyLevel(data.energy_level || 5)
          setMood(data.mood || 5)
          setWeight(data.weight?.toString() || '')
          setNotes(data.notes || '')
          setMealPhotoUrl(data.meal_photo_url)
        }
      })
  }, [user, today])

  const toggleSymptom = (id: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    )
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return
    setUploading(true)
    const ext = file.name.split('.').pop()
    const path = `${user.id}/${today}-meal.${ext}`
    const { data, error } = await supabase.storage
      .from('meal-photos')
      .upload(path, file, { upsert: true })
    if (!error && data) {
      const { data: urlData } = supabase.storage.from('meal-photos').getPublicUrl(path)
      setMealPhotoUrl(urlData.publicUrl)
    }
    setUploading(false)
  }

  const handleSave = async () => {
    if (!user) return
    setSaving(true)

    const logData = {
      user_id: user.id,
      date: today,
      symptoms: selectedSymptoms,
      energy_level: energyLevel,
      mood,
      weight: weight ? parseFloat(weight) : null,
      notes: notes || null,
      meal_photo_url: mealPhotoUrl,
    }

    if (existingLog) {
      await supabase.from('symptom_logs').update(logData).eq('id', existingLog)
    } else {
      await supabase.from('symptom_logs').insert(logData)
    }

    setSaving(false)
    setStep('done')
  }

  const steps: Step[] = ['symptoms', 'vitals', 'weight', 'meal', 'notes']
  const stepIndex = steps.indexOf(step)
  const progress = step === 'done' ? 100 : ((stepIndex + 1) / steps.length) * 100

  if (step === 'done') {
    const isGood = selectedSymptoms.length <= 3 && energyLevel >= 6
    return (
      <div className="min-h-screen flex items-center justify-center p-6 animate-fade-in">
        <div className="text-center max-w-sm">
          <div className="w-20 h-20 bg-sage-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-sage-600" />
          </div>
          <h2 className="font-display text-3xl font-semibold text-gray-800 mb-3">
            {isGood ? 'Ótimo dia! 🌟' : 'Registrado com carinho 💙'}
          </h2>
          <p className="text-gray-500 mb-2">
            {isGood 
              ? 'Você está progredindo! Seus dados mostram melhora.'
              : 'Lembre-se: cada dia difícil é informação valiosa para sua jornada.'}
          </p>
          <p className="text-sm text-gray-400 mb-8">
            {selectedSymptoms.length} sintoma{selectedSymptoms.length !== 1 ? 's' : ''} registrado{selectedSymptoms.length !== 1 ? 's' : ''} · energia {energyLevel}/10
          </p>
          <button onClick={() => router.push('/dashboard')} className="btn-primary w-full py-3">
            Ver meu mapa
          </button>
          <button onClick={() => setStep('symptoms')} className="btn-ghost w-full mt-2">
            Editar registro
          </button>
        </div>
      </div>
    )
  }

  const byCategory = Object.entries(SYMPTOM_CATEGORIES).map(([cat, meta]) => ({
    cat,
    meta,
    symptoms: SYMPTOMS.filter(s => s.category === cat),
  }))

  return (
    <div className="max-w-lg mx-auto animate-fade-in">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-sage-50/90 backdrop-blur-md px-4 pt-10 pb-3">
        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => router.back()} className="btn-ghost p-2 -ml-2">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <p className="text-xs text-gray-400 capitalize">{todayLabel}</p>
            <h1 className="font-display text-lg font-semibold text-gray-800">
              {step === 'symptoms' ? 'Como você está hoje?' :
               step === 'vitals' ? 'Energia e humor' :
               step === 'weight' ? 'Peso do dia' :
               step === 'meal' ? 'Refeição de hoje' :
               'Alguma observação?'}
            </h1>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-sage-500 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between mt-1">
          {steps.map((s, i) => (
            <button
              key={s}
              onClick={() => setStep(s)}
              className={`text-xs ${i <= stepIndex ? 'text-sage-600' : 'text-gray-300'}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pt-2 pb-28">
        
        {/* STEP: Symptoms */}
        {step === 'symptoms' && (
          <div className="space-y-5 animate-slide-up">
            {selectedSymptoms.length > 0 && (
              <div className="p-3 bg-blush-50 rounded-xl border border-blush-100">
                <p className="text-xs text-blush-600 mb-2 font-medium">
                  {selectedSymptoms.length} sintoma{selectedSymptoms.length !== 1 ? 's' : ''} marcado{selectedSymptoms.length !== 1 ? 's' : ''}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedSymptoms.map(id => {
                    const sym = SYMPTOMS.find(s => s.id === id)
                    return sym ? (
                      <button
                        key={id}
                        onClick={() => toggleSymptom(id)}
                        className="badge bg-blush-100 text-blush-700 text-xs cursor-pointer hover:bg-blush-200"
                      >
                        {sym.icon} {sym.label} ×
                      </button>
                    ) : null
                  })}
                </div>
              </div>
            )}

            {byCategory.map(({ cat, meta, symptoms }) => (
              <div key={cat}>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                  {meta.label}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {symptoms.map(symptom => {
                    const active = selectedSymptoms.includes(symptom.id)
                    return (
                      <button
                        key={symptom.id}
                        onClick={() => toggleSymptom(symptom.id)}
                        className={`symptom-chip text-xs ${active ? 'symptom-chip-active' : 'symptom-chip-inactive'}`}
                      >
                        <span>{symptom.icon}</span>
                        <span>{symptom.label}</span>
                        {active && <CheckCircle2 className="w-3.5 h-3.5 text-sage-600" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}

            {selectedSymptoms.length === 0 && (
              <div className="flex items-center gap-3 p-4 bg-sage-50 rounded-xl border border-sage-100">
                <ZapOff className="w-5 h-5 text-sage-400 flex-shrink-0" />
                <p className="text-sm text-sage-700">
                  Sem sintomas? <strong>Isso é uma vitória!</strong> Continue assim 🎉
                </p>
              </div>
            )}
          </div>
        )}

        {/* STEP: Vitals */}
        {step === 'vitals' && (
          <div className="space-y-8 animate-slide-up">
            <div>
              <div className="flex justify-between items-center mb-4">
                <label className="label text-base">⚡ Nível de energia</label>
                <span className="font-display text-3xl font-semibold text-sage-700">{energyLevel}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-400">Exausta</span>
                <input
                  type="range"
                  min="1" max="10" step="1"
                  value={energyLevel}
                  onChange={e => setEnergyLevel(Number(e.target.value))}
                  className="flex-1 accent-sage-600 h-3 rounded-full cursor-pointer"
                />
                <span className="text-sm text-gray-400">Ótima</span>
              </div>
              <div className="flex justify-between mt-1 px-0.5">
                {Array.from({ length: 10 }, (_, i) => (
                  <span key={i} className={`text-xs ${i + 1 === energyLevel ? 'text-sage-600 font-bold' : 'text-gray-200'}`}>|</span>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                <label className="label text-base">💆 Humor emocional</label>
                <span className="font-display text-3xl font-semibold text-mist-600">{mood}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-400">Difícil</span>
                <input
                  type="range"
                  min="1" max="10" step="1"
                  value={mood}
                  onChange={e => setMood(Number(e.target.value))}
                  className="flex-1 accent-mist-500 h-3 rounded-full cursor-pointer"
                />
                <span className="text-sm text-gray-400">Ótimo</span>
              </div>
            </div>

            {/* Mood emoji */}
            <div className="flex justify-between px-2">
              {['😞','😔','😕','😐','🙂','😊','😄','😁','🤩','🌟'].map((e, i) => (
                <button
                  key={i}
                  onClick={() => setMood(i + 1)}
                  className={`text-2xl transition-all duration-150 ${mood === i + 1 ? 'scale-125' : 'opacity-40 hover:opacity-70'}`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP: Weight */}
        {step === 'weight' && (
          <div className="animate-slide-up">
            <div className="text-center mb-8">
              <Scale className="w-12 h-12 text-sage-400 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">
                Registrar seu peso ajuda a visualizar padrões de inflamação e retenção de líquidos.
              </p>
            </div>
            <div className="flex items-center gap-4 justify-center">
              <input
                type="number"
                step="0.1"
                placeholder="68.5"
                value={weight}
                onChange={e => setWeight(e.target.value)}
                className="input text-center text-3xl font-display font-light w-36 py-4"
              />
              <span className="text-xl text-gray-400 font-light">kg</span>
            </div>
            <p className="text-center text-xs text-gray-400 mt-4">Campo opcional — pule se preferir</p>
          </div>
        )}

        {/* STEP: Meal Photo */}
        {step === 'meal' && (
          <div className="animate-slide-up">
            <div className="text-center mb-6">
              <p className="text-gray-500 text-sm">
                Fotografe sua refeição principal para acompanhar sua alimentação ao longo do tempo.
              </p>
            </div>
            
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handlePhotoUpload}
            />
            
            {mealPhotoUrl ? (
              <div className="relative">
                <Image
                  src={mealPhotoUrl}
                  alt="Refeição"
                  width={400}
                  height={300}
                  className="w-full h-48 object-cover rounded-2xl"
                />
                <button
                  onClick={() => fileRef.current?.click()}
                  className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1.5 
                             rounded-xl text-sm font-medium text-gray-700 shadow-md"
                >
                  Trocar foto
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="w-full h-48 border-2 border-dashed border-sage-200 rounded-2xl
                           flex flex-col items-center justify-center gap-3
                           hover:border-sage-400 hover:bg-sage-50 transition-all duration-150
                           disabled:opacity-60"
              >
                {uploading ? (
                  <div className="w-8 h-8 border-2 border-sage-300 border-t-sage-600 rounded-full animate-spin" />
                ) : (
                  <>
                    <Camera className="w-8 h-8 text-sage-400" />
                    <span className="text-sm text-gray-500">Tirar foto ou escolher da galeria</span>
                  </>
                )}
              </button>
            )}
            <p className="text-center text-xs text-gray-400 mt-4">Opcional — pule se preferir</p>
          </div>
        )}

        {/* STEP: Notes */}
        {step === 'notes' && (
          <div className="animate-slide-up">
            <p className="text-gray-500 text-sm mb-4">
              Algo importante aconteceu hoje? Estresse, mudança na dieta, medicação diferente...
            </p>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Ex: Dormi mal, tive reunião estressante, experimentei glúten sem querer..."
              className="input resize-none h-40 leading-relaxed"
            />
            <p className="text-xs text-gray-400 mt-2">Opcional — mas muito útil para a análise da IA</p>
          </div>
        )}
      </div>

      {/* Footer navigation */}
      <div className="fixed bottom-0 inset-x-0 bg-white/90 backdrop-blur-md border-t border-gray-100 p-4">
        <div className="max-w-lg mx-auto flex gap-3">
          {stepIndex > 0 && (
            <button
              onClick={() => setStep(steps[stepIndex - 1])}
              className="btn-secondary py-3 px-5"
            >
              Voltar
            </button>
          )}
          {stepIndex < steps.length - 1 ? (
            <button
              onClick={() => setStep(steps[stepIndex + 1])}
              className="btn-primary flex-1 py-3"
            >
              {step === 'symptoms' && selectedSymptoms.length === 0 ? 'Nenhum sintoma hoje 🎉' : 'Continuar'}
            </button>
          ) : (
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-primary flex-1 py-3 disabled:opacity-60"
            >
              {saving ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Salvando...
                </span>
              ) : 'Salvar registro ✓'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
