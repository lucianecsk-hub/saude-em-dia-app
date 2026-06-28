'use client'

import { useState } from 'react'
import { Leaf, AlertTriangle, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react'

const ANTI_INFLAMMATORY = [
  { emoji: '🫐', name: 'Frutas vermelhas', tip: 'Antocianinas que reduzem anticorpos. Consuma diariamente.' },
  { emoji: '🐟', name: 'Salmão selvagem', tip: 'Ômega-3 anti-inflamatório. 3x na semana.' },
  { emoji: '🥬', name: 'Vegetais crucíferos cozidos', tip: 'Brócolis, couve — cozidos reduzem goitrogênios.' },
  { emoji: '🧄', name: 'Alho e cebola', tip: 'Quercetina e enxofre: imunomoduladores naturais.' },
  { emoji: '🫚', name: 'Azeite extra virgem', tip: 'Oleocanthal com ação semelhante ao ibuprofeno.' },
  { emoji: '🫙', name: 'Cúrcuma + pimenta preta', tip: 'Curcumina ativa com piperina. Ouro anti-inflamatório.' },
  { emoji: '🥑', name: 'Abacate', tip: 'Gorduras boas + magnésio para modular inflamação.' },
  { emoji: '🍠', name: 'Batata-doce', tip: 'Carboidrato de baixo índice glicêmico. Substituto ideal.' },
  { emoji: '🌿', name: 'Ervas frescas', tip: 'Manjericão, alecrim, orégano: polifenóis anti-inflamatórios.' },
  { emoji: '🧑‍🍳', name: 'Caldo de osso', tip: 'Colágeno e minerais para intestino e tireóide.' },
]

const AVOID = [
  { emoji: '🌾', name: 'Glúten', reason: 'Mimetismo molecular com a tireóide — ativa anticorpos em sensíveis.' },
  { emoji: '🥛', name: 'Laticínios convencionais', reason: 'Caseína A1 pró-inflamatória. Prefira cabra, ovelha ou A2.' },
  { emoji: '🍬', name: 'Açúcar refinado', reason: 'Picos de insulina alimentam a cascata inflamatória.' },
  { emoji: '🛢️', name: 'Óleos vegetais refinados', reason: 'Soja, girassol, milho: ômega-6 em excesso = mais inflamação.' },
  { emoji: '🍺', name: 'Álcool', reason: 'Aumenta permeabilidade intestinal e carga do fígado (detox de hormônios).' },
  { emoji: '🧪', name: 'Ultraprocessados', reason: 'Aditivos, emulsificantes e conservantes perturbam a microbiota.' },
  { emoji: '☕', name: 'Café em excesso', reason: 'Pode elevar cortisol e atrapalhar sono já comprometido.' },
]

const SUPPLEMENTS_NOTE = [
  { name: 'Selênio', note: '100-200mcg/dia — cofator essencial para conversão T4→T3 e redução do Anti-TPO.' },
  { name: 'Vitamina D3 + K2', note: 'Essencial para imunidade e autoimunidade. Manter entre 50-80 ng/mL.' },
  { name: 'Magnésio glicina/malato', note: 'Stress, sono e função tireoidiana. 300-400mg à noite.' },
  { name: 'Zinco bisglicionato', note: 'Cofator para conversão T4→T3. 15-30mg longe das refeições.' },
  { name: 'Ômega-3 (EPA+DHA)', note: '2-3g/dia de EPA+DHA de qualidade. Priorize EPA para inflamação.' },
  { name: 'Ferro quelato', note: 'Apenas se ferritina < 70 ng/mL. Não tomar junto com levotiroxina.' },
]

export default function NutritionPage() {
  const [showSupplements, setShowSupplements] = useState(false)

  return (
    <div className="max-w-lg mx-auto px-4 pt-10 pb-4 animate-fade-in">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-gray-800">Alimentação Anti-inflamatória</h1>
        <p className="text-sm text-gray-500 mt-0.5">Baseada na abordagem integrativa para Hashimoto</p>
      </div>

      {/* Disclaimer */}
      <div className="p-3 bg-mist-50 rounded-xl border border-mist-100 mb-5 text-xs text-mist-700">
        ⚕️ Estas informações são educativas. Sempre consulte seu médico integrador ou nutricionista antes de mudanças.
      </div>

      {/* Eat more */}
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle className="w-4 h-4 text-sage-500" />
          <h2 className="font-semibold text-gray-700">Priorize estes alimentos</h2>
        </div>
        <div className="space-y-2">
          {ANTI_INFLAMMATORY.map(item => (
            <div key={item.name} className="flex items-start gap-3 p-3 bg-sage-50 rounded-xl border border-sage-100">
              <span className="text-2xl flex-shrink-0">{item.emoji}</span>
              <div>
                <p className="text-sm font-medium text-gray-700">{item.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">{item.tip}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Avoid */}
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-4 h-4 text-blush-500" />
          <h2 className="font-semibold text-gray-700">Reduza ou elimine</h2>
        </div>
        <div className="space-y-2">
          {AVOID.map(item => (
            <div key={item.name} className="flex items-start gap-3 p-3 bg-blush-50 rounded-xl border border-blush-100">
              <span className="text-2xl flex-shrink-0">{item.emoji}</span>
              <div>
                <p className="text-sm font-medium text-gray-700">{item.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">{item.reason}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Supplements */}
      <div className="card">
        <button
          onClick={() => setShowSupplements(!showSupplements)}
          className="w-full flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <Leaf className="w-4 h-4 text-sage-500" />
            <span className="font-semibold text-gray-700">Suplementos para Hashimoto</span>
          </div>
          {showSupplements ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>

        {showSupplements && (
          <div className="mt-4 space-y-3 animate-fade-in">
            <p className="text-xs text-gray-500">⚠️ Apenas sob orientação profissional. Doses e formas variam por pessoa.</p>
            {SUPPLEMENTS_NOTE.map(supp => (
              <div key={supp.name} className="p-3 bg-warm-50 rounded-xl border border-warm-100">
                <p className="text-sm font-semibold text-warm-700">{supp.name}</p>
                <p className="text-xs text-gray-600 mt-0.5">{supp.note}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Empathy */}
      <div className="mt-5 p-4 bg-gradient-to-br from-warm-50 to-sage-50 rounded-2xl border border-warm-100">
        <p className="font-display text-base text-gray-700 mb-1">Alimentação é informação 🌱</p>
        <p className="text-xs text-gray-500 leading-relaxed">
          Cada refeição anti-inflamatória é um sinal de cuidado que você envia ao seu corpo. 
          Pequenas trocas consistentes têm mais poder que perfeição pontual.
        </p>
      </div>
    </div>
  )
}
