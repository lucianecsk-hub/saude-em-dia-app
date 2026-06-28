export const SYMPTOMS = [
  // Energia e Mental
  { id: 'fatigue', label: 'Fadiga extrema', category: 'energia', icon: '😴' },
  { id: 'brain_fog', label: 'Névoa mental', category: 'energia', icon: '🌫️' },
  { id: 'memory', label: 'Dificuldade de memória', category: 'energia', icon: '🧠' },
  { id: 'concentration', label: 'Dificuldade de concentração', category: 'energia', icon: '🎯' },
  // Emocional
  { id: 'depression', label: 'Depressão', category: 'emocional', icon: '💙' },
  { id: 'anxiety', label: 'Ansiedade', category: 'emocional', icon: '🫀' },
  { id: 'mood_swings', label: 'Mudanças de humor', category: 'emocional', icon: '🌊' },
  { id: 'low_libido', label: 'Libido baixa', category: 'emocional', icon: '🌸' },
  // Cabelo e Pele
  { id: 'hair_loss', label: 'Queda de cabelo', category: 'cabelo_pele', icon: '💇' },
  { id: 'eyebrow_thinning', label: 'Sobrancelha afinando', category: 'cabelo_pele', icon: '👁️' },
  { id: 'dry_skin', label: 'Pele seca', category: 'cabelo_pele', icon: '🧴' },
  { id: 'weak_nails', label: 'Unhas fracas e quebradiças', category: 'cabelo_pele', icon: '💅' },
  { id: 'melasma', label: 'Melasma e manchas na pele', category: 'cabelo_pele', icon: '🔮' },
  // Corpo
  { id: 'joint_pain', label: 'Dores nas articulações', category: 'corpo', icon: '🦴' },
  { id: 'muscle_pain', label: 'Dores musculares', category: 'corpo', icon: '💪' },
  { id: 'morning_swelling', label: 'Inchaço ao acordar', category: 'corpo', icon: '🌅' },
  { id: 'body_swelling', label: 'Inchaço no corpo', category: 'corpo', icon: '🫧' },
  { id: 'weight_gain', label: 'Ganho de peso inexplicável', category: 'corpo', icon: '⚖️' },
  { id: 'cold_intolerance', label: 'Intolerância ao frio', category: 'corpo', icon: '🥶' },
  { id: 'heat_intolerance', label: 'Intolerância ao calor', category: 'corpo', icon: '🥵' },
  // Digestivo
  { id: 'constipation', label: 'Constipação', category: 'digestivo', icon: '🌿' },
  { id: 'diarrhea', label: 'Diarreia', category: 'digestivo', icon: '💧' },
  { id: 'bloating', label: 'Inchaço abdominal', category: 'digestivo', icon: '🫁' },
  // Cardíaco e Voz
  { id: 'palpitations', label: 'Palpitações', category: 'cardio', icon: '❤️' },
  { id: 'hoarseness', label: 'Rouquidão e pigarro', category: 'cardio', icon: '🎙️' },
  // Olhos
  { id: 'dry_eyes', label: 'Olhos secos (sensação de areia)', category: 'olhos', icon: '👀' },
  // Hormonal
  { id: 'irregular_cycle', label: 'Ciclo menstrual irregular', category: 'hormonal', icon: '🌙' },
]

export const SYMPTOM_CATEGORIES = {
  energia: { label: 'Energia & Mente', color: 'mist' },
  emocional: { label: 'Emocional', color: 'blush' },
  cabelo_pele: { label: 'Cabelo & Pele', color: 'warm' },
  corpo: { label: 'Corpo', color: 'sage' },
  digestivo: { label: 'Digestivo', color: 'sage' },
  cardio: { label: 'Cardíaco & Voz', color: 'blush' },
  olhos: { label: 'Olhos', color: 'mist' },
  hormonal: { label: 'Hormonal', color: 'warm' },
}

// Integrative reference ranges (different from conventional lab ranges)
export const EXAM_REFERENCES = {
  TSH: {
    name: 'TSH',
    unit: 'mUI/L',
    conventional: { min: 0.4, max: 4.0 },
    integrative: { min: 0.5, max: 2.5 },
    description: 'Na medicina integrativa, TSH acima de 2.5 já pode indicar hipotireoidismo subclínico.',
    trend: 'lower_better',
  },
  T4_LIVRE: {
    name: 'T4 Livre',
    unit: 'ng/dL',
    conventional: { min: 0.8, max: 1.8 },
    integrative: { min: 1.1, max: 1.8 },
    description: 'T4 Livre deve estar na metade superior do intervalo para boa conversão.',
    trend: 'higher_better',
  },
  T3_LIVRE: {
    name: 'T3 Livre',
    unit: 'pg/mL',
    conventional: { min: 2.3, max: 4.2 },
    integrative: { min: 3.2, max: 4.2 },
    description: 'T3 Livre é o hormônio ativo. Deve estar no terço superior.',
    trend: 'higher_better',
  },
  T3_REVERSO: {
    name: 'T3 Reverso',
    unit: 'pg/mL',
    conventional: { min: 9.2, max: 24.1 },
    integrative: { min: 9.2, max: 15.0 },
    description: 'T3 Reverso elevado bloqueia a ação do T3. Deve ser baixo.',
    trend: 'lower_better',
  },
  ANTI_TPO: {
    name: 'Anti-TPO',
    unit: 'UI/mL',
    conventional: { min: 0, max: 35 },
    integrative: { min: 0, max: 35 },
    description: 'Anticorpo que confirma a autoimunidade. Quanto mais baixo, melhor.',
    trend: 'lower_better',
  },
  ANTI_TG: {
    name: 'Anti-Tireoglobulina',
    unit: 'UI/mL',
    conventional: { min: 0, max: 40 },
    integrative: { min: 0, max: 40 },
    description: 'Anticorpo da Hashimoto. Acompanhar a tendência é mais importante que o valor isolado.',
    trend: 'lower_better',
  },
  FERRO: {
    name: 'Ferro Sérico',
    unit: 'μg/dL',
    conventional: { min: 50, max: 170 },
    integrative: { min: 80, max: 150 },
    description: 'Na medicina integrativa feminina, ferro abaixo de 80 já é deficiência funcional.',
    trend: 'range',
  },
  FERRITINA: {
    name: 'Ferritina',
    unit: 'ng/mL',
    conventional: { min: 12, max: 150 },
    integrative: { min: 70, max: 150 },
    description: 'Ferritina < 70 ng/mL em mulheres impacta cabelo, energia e função tireoidiana.',
    trend: 'higher_better',
    key_insight: 'Mínimo integrativo: 70 ng/mL (vs 12 convencional)',
  },
  VIT_D: {
    name: 'Vitamina D',
    unit: 'ng/mL',
    conventional: { min: 20, max: 60 },
    integrative: { min: 50, max: 80 },
    description: 'Vitamina D é essencial para imunidade e modulação da autoimunidade.',
    trend: 'higher_better',
  },
  VIT_B12: {
    name: 'Vitamina B12',
    unit: 'pg/mL',
    conventional: { min: 200, max: 900 },
    integrative: { min: 500, max: 900 },
    description: 'B12 < 500 já causa déficit neurológico na visão integrativa.',
    trend: 'higher_better',
  },
  ZINCO: {
    name: 'Zinco',
    unit: 'μg/dL',
    conventional: { min: 60, max: 120 },
    integrative: { min: 90, max: 120 },
    description: 'Zinco é cofator essencial para conversão T4→T3.',
    trend: 'higher_better',
  },
  MAGNESIO: {
    name: 'Magnésio',
    unit: 'mg/dL',
    conventional: { min: 1.7, max: 2.5 },
    integrative: { min: 2.0, max: 2.5 },
    description: 'Magnésio modula stress e inflamação. Deve estar no terço superior.',
    trend: 'higher_better',
  },
  PCR: {
    name: 'PCR (Proteína C-Reativa)',
    unit: 'mg/L',
    conventional: { min: 0, max: 5.0 },
    integrative: { min: 0, max: 1.0 },
    description: 'Marcador de inflamação. Na medicina integrativa, acima de 1.0 já é sinal de alerta.',
    trend: 'lower_better',
  },
  VHS: {
    name: 'VHS (Hemossedimentação)',
    unit: 'mm/h',
    conventional: { min: 0, max: 20 },
    integrative: { min: 0, max: 10 },
    description: 'Marcador de inflamação sistêmica.',
    trend: 'lower_better',
  },
}

export type ExamKey = keyof typeof EXAM_REFERENCES

export function getExamStatus(key: ExamKey, value: number): 'good' | 'warn' | 'alert' | 'conventional' {
  const ref = EXAM_REFERENCES[key]
  if (!ref) return 'warn'
  
  const { integrative } = ref
  
  if (ref.trend === 'lower_better') {
    if (value <= integrative.max * 0.7) return 'good'
    if (value <= integrative.max) return 'warn'
    return 'alert'
  }
  
  if (ref.trend === 'higher_better') {
    if (value >= integrative.min) return 'good'
    if (value >= ref.conventional.min) return 'conventional'
    return 'alert'
  }
  
  // range
  if (value >= integrative.min && value <= integrative.max) return 'good'
  if (value >= ref.conventional.min && value <= ref.conventional.max) return 'conventional'
  return 'alert'
}
