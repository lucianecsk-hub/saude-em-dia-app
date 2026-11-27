'use client'

import { CartesianGrid, Line, LineChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ResultadoComData } from '@/lib/tipos'
import { fmtData } from '@/lib/util'

export type Ponto = {
  data: string; valor: number; ref_min: number | null; ref_max: number | null; unidade: string | null
}

// Ignora maiúsculas, acentos e espaços repetidos.
export const simplificar = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim()

// Agrupa os resultados numéricos por parâmetro, em ordem de data.
export function agrupar(resultados: ResultadoComData[]): Record<string, Ponto[]> {
  const grupos: Record<string, { nome: string; data: string; pontos: Ponto[] }> = {}
  resultados.forEach(r => {
    if (r.valor === null) return
    const nome = r.parametro.trim()
    const chave = `${simplificar(nome)}|${simplificar(r.unidade ?? '')}`
    const g = (grupos[chave] ??= { nome, data: '', pontos: [] })
    if (r.exames.data_coleta >= g.data) { g.nome = nome; g.data = r.exames.data_coleta }
    g.pontos.push({ data: r.exames.data_coleta, valor: r.valor, ref_min: r.ref_min, ref_max: r.ref_max, unidade: r.unidade })
  })
  // O mesmo parâmetro em unidades diferentes fica separado, para não comparar errado.
  const mapa: Record<string, Ponto[]> = {}
  const lista = Object.values(grupos)
  lista.forEach(g => {
    const repetido = lista.filter(o => simplificar(o.nome) === simplificar(g.nome)).length > 1
    const rotulo = repetido ? `${g.nome} [${g.pontos[0].unidade || 'sem unidade'}]` : g.nome
    mapa[rotulo] = g.pontos.sort((a, b) => a.data.localeCompare(b.data))
  })
  return mapa
}

export default function GraficoParametro({ parametro, pontos, altura = 240 }: {
  parametro: string; pontos: Ponto[]; altura?: number
}) {
  const ultimo = pontos[pontos.length - 1]
  const dados = pontos.map(p => ({ ...p, rotulo: fmtData(p.data) }))
  const temRef = ultimo.ref_min !== null && ultimo.ref_max !== null
  // A escala precisa incluir a faixa de referência, senão ela não aparece.
  const todos = [...pontos.map(p => p.valor), ...(temRef ? [ultimo.ref_min!, ultimo.ref_max!] : [])]
  const menor = Math.min(...todos), maior = Math.max(...todos)
  const folga = (maior - menor) * 0.1 || Math.abs(maior) * 0.1 || 1
  const base = menor >= 0 ? Math.max(0, menor - folga) : menor - folga
  const numero = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
  return (
    <figure className="avoid-break">
      <figcaption className="font-bold mb-1">
        {parametro}{ultimo.unidade ? <span className="text-ink-soft font-normal"> ({ultimo.unidade})</span> : null}
      </figcaption>
      <div style={{ width: '100%', height: altura }}>
        <ResponsiveContainer>
          <LineChart data={dados} margin={{ top: 8, right: 16, bottom: 4, left: 0 }}>
            <CartesianGrid stroke="#CFE0DA" strokeDasharray="3 3" />
            {temRef && <ReferenceArea y1={ultimo.ref_min!} y2={ultimo.ref_max!} fill="#2E7D32" fillOpacity={0.12} />}
            <XAxis dataKey="rotulo" tick={{ fontSize: 13, fill: '#1B2B26' }} />
            <YAxis tick={{ fontSize: 13, fill: '#1B2B26' }} width={64} domain={[base, maior + folga]} tickFormatter={numero} />
            <Tooltip formatter={(v: number) => [numero(v), 'Valor']} />
            <Line type="linear" dataKey="valor" stroke="#1F6F5C" strokeWidth={3} dot={{ r: 5, fill: '#1F6F5C' }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      {temRef && <p className="text-sm text-ink-soft">Faixa verde: valores de referência ({numero(ultimo.ref_min!)} a {numero(ultimo.ref_max!)}).</p>}
    </figure>
  )
}
