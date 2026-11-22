'use client'

import { CartesianGrid, Line, LineChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ResultadoComData } from '@/lib/tipos'
import { fmtData } from '@/lib/util'

export type Ponto = {
  data: string; valor: number; ref_min: number | null; ref_max: number | null; unidade: string | null
}

// Agrupa os resultados numéricos por parâmetro, em ordem de data.
export function agrupar(resultados: ResultadoComData[]): Record<string, Ponto[]> {
  const mapa: Record<string, Ponto[]> = {}
  resultados.forEach(r => {
    if (r.valor === null) return
    const chave = r.parametro.trim()
    ;(mapa[chave] ??= []).push({
      data: r.exames.data_coleta, valor: r.valor, ref_min: r.ref_min, ref_max: r.ref_max, unidade: r.unidade,
    })
  })
  Object.values(mapa).forEach(l => l.sort((a, b) => a.data.localeCompare(b.data)))
  return mapa
}

export default function GraficoParametro({ parametro, pontos, altura = 240 }: {
  parametro: string; pontos: Ponto[]; altura?: number
}) {
  const ultimo = pontos[pontos.length - 1]
  const dados = pontos.map(p => ({ ...p, rotulo: fmtData(p.data) }))
  const temRef = ultimo.ref_min !== null && ultimo.ref_max !== null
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
            <YAxis tick={{ fontSize: 13, fill: '#1B2B26' }} width={48} domain={['auto', 'auto']} />
            <Tooltip />
            <Line type="monotone" dataKey="valor" stroke="#1F6F5C" strokeWidth={3} dot={{ r: 5, fill: '#1F6F5C' }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      {temRef && <p className="text-sm text-ink-soft">Faixa verde: valores de referência ({ultimo.ref_min}–{ultimo.ref_max}).</p>}
    </figure>
  )
}
