import { Linha } from '@/lib/agenda'

// Folha entregue ao cliente.
export default function Folha({ nome, data, linhas, biotina, rascunho }: {
  nome: string; data: string; linhas: Linha[]; biotina: string[]; rascunho: boolean
}) {
  return (
    <article className={`folha card space-y-4 !p-4 sm:!p-8 ${rascunho ? 'no-print' : 'print-page'}`}>
      <header className="border-b-2 border-brand pb-3">
        <p className="text-brand font-bold tracking-wide uppercase text-sm">{rascunho ? 'Rascunho — ainda não aprovado' : 'Seus horários do dia'}</p>
        <h2 className="text-3xl font-bold mt-1">{nome}</h2>
        <p className="text-lg">Data: <b>{data}</b></p>
      </header>
      <table className="w-full text-left">
        <thead><tr className="border-b-2 border-brand-line text-sm"><th className="py-1 w-8" aria-label="Feito">✓</th><th className="pr-3">Hora</th><th className="pr-3">O que fazer</th><th>Dose</th></tr></thead>
        <tbody>
          {linhas.map((l, n) => l.tipo === 'item' ? (
            <tr key={n} className="border-b border-brand-line align-top avoid-break">
              <td className="py-2"><span className="inline-block w-5 h-5 border-2 border-ink rounded" /></td>
              <td className="py-2 pr-3 font-bold">{l.hora}</td>
              <td className="py-2 pr-3"><p className="font-bold">{l.nome}</p><p className="text-sm text-ink-soft">{l.quando}</p>{l.orientacoes && <p className="text-sm">{l.orientacoes}</p>}</td>
              <td className="py-2">{l.dose || '—'}</td>
            </tr>
          ) : (
            <tr key={n} className="border-b border-brand-line bg-brand-light align-top avoid-break" style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }}>
              <td />
              <td className="py-2 pr-3 font-bold">{l.hora}</td>
              <td className="py-2" colSpan={2}><p className="font-bold uppercase">{l.nome}</p>{l.tipo === 'refeicao' && l.orientacoes && <p className="text-sm whitespace-pre-wrap">{l.orientacoes}</p>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <section className="avoid-break space-y-1 border-t-2 border-brand pt-3">
        <h3 className="font-bold text-lg">🩸 Antes do exame de sangue</h3>
        <ul className="list-disc pl-5 space-y-1">
          <li><b>Fale com seu médico com antecedência</b> sobre quais remédios e suplementos tomar ou pausar antes da coleta, inclusive o remédio da <b>tireoide</b>.</li>
          <li><b>Não suspenda nenhum remédio por conta própria.</b> Siga o que o médico orientar.</li>
          <li>Se você toma <b>biotina</b> ou outra substância que possa alterar os resultados, <b>converse com o médico sobre a necessidade de parar 2 dias antes</b> da coleta.</li>
          <li><b>Avise o laboratório</b> de tudo o que está tomando, com a data e a hora da última dose.</li>
          {biotina.length > 0 && <li>Esta receita contém <b>biotina</b> em: {biotina.join(', ')}.</li>}
        </ul>
      </section>
    </article>
  )
}
