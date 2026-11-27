import { useEffect, useRef } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import type { Ponto } from '@/components/GraficoParametro'
import { fmtData, posicaoValor } from '@/lib/util'

// Parâmetros nas linhas e datas em ordem cronológica nas colunas.
export default function TabelaEvolucao({ series }: { series: Record<string, Ponto[]> }) {
  const datas = Array.from(new Set(Object.values(series).flatMap(l => l.map(p => p.data)))).sort()
  const caixa = useRef<HTMLDivElement>(null)
  // Abre já mostrando as datas mais recentes.
  useEffect(() => { if (caixa.current) caixa.current.scrollLeft = caixa.current.scrollWidth }, [datas.length])
  return (
    <div ref={caixa} className="card overflow-x-auto">
      <table className="text-left border-collapse">
        <thead>
          <tr className="border-b border-brand-line">
            <th className="sticky left-0 bg-white py-2 pr-4">Parâmetro</th>
            {datas.map(d => <th key={d} className="px-3 whitespace-nowrap">{fmtData(d)}</th>)}
          </tr>
        </thead>
        <tbody>
          {Object.keys(series).sort().map(nome => (
            <tr key={nome} className="border-b border-brand-line/60">
              <th className="sticky left-0 bg-white py-2 pr-4 font-semibold">
                {nome}<span className="block text-sm font-normal text-ink-soft">{series[nome][0].unidade}</span>
              </th>
              {datas.map(d => (
                <td key={d} className="px-3 whitespace-nowrap">
                  {series[nome].filter(p => p.data === d).map((p, i) => {
                    const pos = posicaoValor(p.valor, p.ref_min, p.ref_max)
                    return (
                      <span key={i} className={`flex items-center gap-1 ${pos === 'abaixo' ? 'text-bad font-bold' : pos === 'acima' ? 'text-warn font-bold' : ''}`}>
                        {p.valor.toLocaleString('pt-BR', { maximumFractionDigits: 4 })}
                        {pos === 'abaixo' && <ArrowDown className="w-4 h-4" aria-label="abaixo da referência" />}
                        {pos === 'acima' && <ArrowUp className="w-4 h-4" aria-label="acima da referência" />}
                      </span>
                    )
                  })}
                  {!series[nome].some(p => p.data === d) && <span className="text-ink-soft">—</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
