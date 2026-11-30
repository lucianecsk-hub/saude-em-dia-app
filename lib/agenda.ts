// Organiza os horários de um protocolo. Usa somente o que foi cadastrado:
// o sistema não conhece nem inventa interações entre medicamentos.

export type Refeicao = 'cafe' | 'almoco' | 'jantar'
export type Quando = 'jejum' | 'antes' | 'com' | 'depois' | 'deitar' | 'fixo'
export type Tomada = { quando: Quando; refeicao?: Refeicao; minutos?: number; hora?: string }
export type Regra = { tipo: 'longe' | 'depois'; item: string; minutos: number }
export type Horarios = { tomadas: Tomada[]; regras: Regra[]; biotina?: boolean; ordem?: number }
export type Rotina = {
  acordar: string; cafe: string; almoco: string; jantar: string; dormir: string
  obs_cafe?: string; obs_almoco?: string; obs_jantar?: string
}
export type ItemAgenda = { id: string; nome: string; dose: string | null; orientacoes: string | null; horarios: Horarios | null }
export type Linha =
  | { tipo: 'item'; min: number; hora: string; itemId: string; nome: string; dose: string; orientacoes: string; quando: string }
  | { tipo: 'refeicao'; min: number; hora: string; nome: string; orientacoes: string }
  | { tipo: 'rotina'; min: number; hora: string; nome: string }
export type Agenda = {
  rotina: Rotina
  aprovada?: { em: string; assinatura: string; linhas: Linha[]; biotina: string[] } | null
}

export const ROTINA_VAZIA: Rotina = { acordar: '', cafe: '', almoco: '', jantar: '', dormir: '' }
export const NOME_REFEICAO: Record<Refeicao, string> = { cafe: 'Café da manhã', almoco: 'Almoço', jantar: 'Jantar' }
const DO_NOME: Record<Refeicao, string> = { cafe: 'do café da manhã', almoco: 'do almoço', jantar: 'do jantar' }
export const MINUTOS_PADRAO = 30
const PASSO = 5
const FOLGA = 120 // quanto o sistema pode afastar um item do horário preferido

const emMinutos = (h?: string) => (h && /^\d{2}:\d{2}/.test(h) ? Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5)) : null)
export const hhmm = (m: number) => {
  const d = ((m % 1440) + 1440) % 1440
  return `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`
}
export const duracaoTexto = (m: number) => m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`
const distancia = (a: number, b: number) => { const d = Math.abs(a - b) % 1440; return Math.min(d, 1440 - d) }

export function textoQuando(t: Tomada): string {
  const m = duracaoTexto(t.minutos ?? MINUTOS_PADRAO)
  const r = DO_NOME[t.refeicao ?? 'cafe']
  if (t.quando === 'jejum') return 'Em jejum'
  if (t.quando === 'antes') return `Antes ${r} (pelo menos ${m})`
  if (t.quando === 'com') return `Junto com o ${r.slice(3)}`
  if (t.quando === 'depois') return `Depois ${r} (pelo menos ${m})`
  if (t.quando === 'deitar') return 'Antes de dormir'
  return 'Horário marcado'
}

type Variavel = { item: ItemAgenda; i: number; t: Tomada; pref: number; opcoes: number[] }

export function organizar(rotina: Rotina, itens: ItemAgenda[]): { linhas: Linha[]; problemas: string[] } {
  const problemas: string[] = []
  const acordar = emMinutos(rotina.acordar)
  if (acordar === null || emMinutos(rotina.dormir) === null) {
    return { linhas: [], problemas: ['Informe a que horas a pessoa acorda e dorme.'] }
  }
  // Horários depois da meia-noite contam como o fim do mesmo dia.
  const noDia = (h?: string) => { const m = emMinutos(h); return m === null ? null : m < acordar ? m + 1440 : m }
  const dormir = noDia(rotina.dormir)!
  const refeicoes = { cafe: noDia(rotina.cafe), almoco: noDia(rotina.almoco), jantar: noDia(rotina.jantar) }

  const vars: Variavel[] = []
  const ordenados = [...itens].sort((a, b) => a.nome.localeCompare(b.nome) || a.id.localeCompare(b.id))
  for (const item of ordenados) {
    const tomadas = item.horarios?.tomadas ?? []
    if (!tomadas.length) { problemas.push(`${item.nome}: falta dizer quando tomar.`); continue }
    tomadas.forEach((t, i) => {
      const min = t.minutos ?? MINUTOS_PADRAO
      const ref = t.quando === 'jejum' ? refeicoes.cafe : refeicoes[t.refeicao ?? 'cafe']
      let de: number, ate: number, pref: number
      if (t.quando === 'fixo') {
        const h = noDia(t.hora)
        if (h === null) { problemas.push(`${item.nome}: falta o horário marcado.`); return }
        de = ate = pref = h
      } else if (t.quando === 'deitar') {
        pref = Math.max(acordar, dormir - min); de = Math.max(acordar, dormir - FOLGA); ate = dormir
      } else if (t.quando === 'jejum') {
        pref = de = acordar; ate = ref === null ? acordar + FOLGA : ref - min
      } else {
        if (ref === null) { problemas.push(`${item.nome}: o horário ${DO_NOME[t.refeicao ?? 'cafe']} não foi informado.`); return }
        if (t.quando === 'com') de = ate = pref = ref
        else if (t.quando === 'antes') { pref = ate = ref - min; de = Math.max(acordar, ate - FOLGA) }
        else { pref = de = ref + min; ate = Math.min(dormir, de + FOLGA) }
      }
      if (de > ate) { problemas.push(`${item.nome}: “${textoQuando(t)}” não cabe na rotina informada.`); return }
      const opcoes: number[] = []
      for (let m = de; m <= ate; m += PASSO) opcoes.push(m)
      if (!opcoes.includes(ate)) opcoes.push(ate)
      if (!opcoes.includes(pref) && pref >= de && pref <= ate) opcoes.push(pref)
      opcoes.sort((a, b) => Math.abs(a - pref) - Math.abs(b - pref) || a - b)
      vars.push({ item, i, t, pref, opcoes })
    })
  }

  // Regras entre pares de tomadas.
  const primeira = (id: string) => vars.map((v, n) => ({ v, n })).filter(x => x.v.item.id === id).sort((a, b) => a.v.pref - b.v.pref)[0]?.n
  type Par = { a: number; b: number; ok: (ta: number, tb: number) => boolean }
  const pares: Par[] = []
  vars.forEach((v, a) => (v.item.horarios?.regras ?? []).forEach(r => {
    if (r.item === v.item.id) return
    if (r.tipo === 'longe') vars.forEach((o, b) => { if (o.item.id === r.item) pares.push({ a, b, ok: (x, y) => distancia(x, y) >= r.minutos }) })
    else { const b = primeira(r.item); if (b !== undefined) pares.push({ a, b, ok: (x, y) => x - y >= r.minutos }) }
  }))
  const vizinhos: { outro: number; ok: (meu: number, dele: number) => boolean }[][] = vars.map(() => [])
  pares.forEach(p => {
    vizinhos[p.a].push({ outro: p.b, ok: p.ok })
    vizinhos[p.b].push({ outro: p.a, ok: (m, d) => p.ok(d, m) })
  })

  const horas: (number | null)[] = vars.map(() => null)
  const visto = new Set<number>()
  vars.forEach((_, inicio) => {
    if (visto.has(inicio)) return
    const grupo = [inicio]; visto.add(inicio)
    for (let k = 0; k < grupo.length; k++) vizinhos[grupo[k]].forEach(v => { if (!visto.has(v.outro)) { visto.add(v.outro); grupo.push(v.outro) } })

    // 1) Busca uma combinação que cumpra todas as regras do grupo.
    let passos = 0
    const buscar = (livres: Map<number, number[]>): boolean => {
      if (!livres.size) return true
      let escolhido = -1, menor = Infinity
      livres.forEach((o, n) => { if (o.length < menor) { menor = o.length; escolhido = n } })
      for (const t of livres.get(escolhido)!) {
        if (++passos > 20000) return false
        const resto = new Map(livres); resto.delete(escolhido)
        let possivel = true
        for (const v of vizinhos[escolhido]) {
          const o = resto.get(v.outro)
          if (!o) continue
          const f = o.filter(u => v.ok(t, u))
          if (!f.length) { possivel = false; break }
          resto.set(v.outro, f)
        }
        if (!possivel) continue
        horas[escolhido] = t
        if (buscar(resto)) return true
        horas[escolhido] = null
      }
      return false
    }
    if (buscar(new Map(grupo.map(n => [n, vars[n].opcoes])))) return

    // 2) Se não houver, escolhe o que quebra menos regras; o conflito aparece abaixo.
    grupo.forEach(n => { horas[n] = vars[n].pref })
    for (let volta = 0; volta < 5; volta++) grupo.forEach(n => {
      const falhas = (t: number) => vizinhos[n].filter(v => !v.ok(t, horas[v.outro]!)).length
      let melhor = horas[n]!, qtd = falhas(melhor)
      for (const t of vars[n].opcoes) { const q = falhas(t); if (q < qtd) { qtd = q; melhor = t } }
      horas[n] = melhor
    })
  })

  // Conferência final, feita sobre os horários que serão mostrados.
  ordenados.forEach(item => (item.horarios?.regras ?? []).forEach(r => {
    const outro = itens.find(o => o.id === r.item)
    if (!outro || outro.id === item.id) return
    const de = (id: string) => vars.flatMap((v, n) => (v.item.id === id ? [horas[n]!] : [])).sort((a, b) => a - b)
    const meus = de(item.id), deles = de(outro.id)
    if (!meus.length || !deles.length) return
    for (const m of meus) for (const d of r.tipo === 'longe' ? deles : deles.slice(0, 1)) {
      if (r.tipo === 'longe' && distancia(m, d) < r.minutos)
        problemas.push(`${item.nome} (${hhmm(m)}) e ${outro.nome} (${hhmm(d)}): a regra pede ${duracaoTexto(r.minutos)} de distância, mas há ${duracaoTexto(distancia(m, d))}.`)
      if (r.tipo === 'depois' && m - d < r.minutos)
        problemas.push(`${item.nome} (${hhmm(m)}) precisa ser pelo menos ${duracaoTexto(r.minutos)} depois de ${outro.nome} (${hhmm(d)}).`)
    }
  }))

  const linhas: Linha[] = vars.map((v, n) => ({
    tipo: 'item' as const, min: horas[n]!, hora: hhmm(horas[n]!), itemId: v.item.id, nome: v.item.nome,
    dose: v.item.dose ?? '', orientacoes: v.item.orientacoes ?? '', quando: textoQuando(v.t),
  }))
  ;(Object.keys(refeicoes) as Refeicao[]).forEach(r => {
    const m = refeicoes[r]
    if (m !== null) linhas.push({ tipo: 'refeicao', min: m, hora: hhmm(m), nome: NOME_REFEICAO[r], orientacoes: rotina[`obs_${r}`]?.trim() ?? '' })
  })
  linhas.push({ tipo: 'rotina', min: acordar, hora: hhmm(acordar), nome: 'Acordar' }, { tipo: 'rotina', min: dormir, hora: hhmm(dormir), nome: 'Dormir' })
  const peso = (l: Linha) => (l.tipo === 'rotina' ? (l.nome === 'Acordar' ? 0 : 3) : l.tipo === 'refeicao' ? 1 : 2)
  linhas.sort((a, b) => a.min - b.min || peso(a) - peso(b) || a.nome.localeCompare(b.nome))
  return { linhas, problemas: Array.from(new Set(problemas)) }
}

export const temBiotina = (i: ItemAgenda) => !!i.horarios?.biotina || /biotina/i.test(`${i.nome} ${i.orientacoes ?? ''}`)

// Muda sempre que algo que aparece na folha muda; assim uma aprovação antiga deixa de valer.
export function assinatura(rotina: Rotina, itens: ItemAgenda[]) {
  const ordem = (o: unknown): unknown => Array.isArray(o) ? o.map(ordem)
    : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '' && v !== false).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, ordem(v)])) : o
  return JSON.stringify(ordem({
    rotina,
    itens: [...itens].sort((a, b) => a.id.localeCompare(b.id)).map(i => ({ id: i.id, nome: i.nome, dose: i.dose ?? '', orientacoes: i.orientacoes ?? '', horarios: i.horarios && { ...i.horarios, ordem: undefined } })),
  }))
}
