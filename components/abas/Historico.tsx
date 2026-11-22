'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { msgErro, ok } from '@/lib/db'
import {
  Anamnese, Anexo, Consulta, Exame, ItemProtocolo, Paciente, Protocolo, Queixa, Resultado,
  ROTULO_RESULTADO, ROTULO_STATUS_ITEM, ROTULO_STATUS_PROTOCOLO, ROTULO_STATUS_QUEIXA, ROTULO_TIPO,
} from '@/lib/tipos'
import { fmtData, idade } from '@/lib/util'
import { respostasLegiveis } from '@/lib/anamnese-modelo'
import { Carregando, Chip, Erro, tipoResultado } from '@/components/Ui'
import { ChipValor } from '@/components/abas/Exames'
import { tipoQueixa } from '@/components/abas/Queixas'

type ProtComItens = Protocolo & { itens_protocolo: ItemProtocolo[] }
type ExameComRes = Exame & { resultados_exame: Resultado[] }
type Tudo = {
  anamneses: Anamnese[]; queixas: Queixa[]; protocolos: ProtComItens[]
  exames: ExameComRes[]; consultas: Consulta[]; anexos: Anexo[]
}

function Secao({ titulo, n, children }: { titulo: string; n: number; children: React.ReactNode }) {
  return (
    <section className="card space-y-3">
      <h2 className="h-section">{titulo} <span className="text-ink-soft font-normal">({n})</span></h2>
      {n === 0 ? <p className="text-ink-soft">Nada registrado.</p> : children}
    </section>
  )
}

// Visão única com TUDO o que foi escrito e prescrito para o paciente.
export default function Historico({ paciente }: { paciente: Paciente }) {
  const [t, setT] = useState<Tudo | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    (async () => {
      const id = paciente.id
      try {
        const [anamneses, queixas, protocolos, exames, consultas, anexos] = await Promise.all([
          ok<Anamnese[]>(supabase.from('anamneses').select('*').eq('paciente_id', id).order('data', { ascending: false })),
          ok<Queixa[]>(supabase.from('queixas').select('*').eq('paciente_id', id).order('created_at', { ascending: false })),
          ok<ProtComItens[]>(supabase.from('protocolos').select('*, itens_protocolo(*)').eq('paciente_id', id).order('inicio', { ascending: false, nullsFirst: false })),
          ok<ExameComRes[]>(supabase.from('exames').select('*, resultados_exame(*)').eq('paciente_id', id).order('data_coleta', { ascending: false })),
          ok<Consulta[]>(supabase.from('consultas').select('*').eq('paciente_id', id).order('data', { ascending: false })),
          ok<Anexo[]>(supabase.from('anexos').select('*').eq('paciente_id', id).order('created_at', { ascending: false })),
        ])
        setT({ anamneses, queixas, protocolos, exames, consultas, anexos })
      } catch (e) { setErro(msgErro(e)) }
    })()
  }, [paciente.id])

  if (erro) return <Erro msg={erro} />
  if (!t) return <Carregando texto="Reunindo tudo sobre o paciente..." />

  const ordemQ: Record<string, number> = { persiste: 0, melhorou: 1, resolvida: 2 }
  const queixas = [...t.queixas].sort((a, b) => ordemQ[a.status] - ordemQ[b.status])

  return (
    <div className="space-y-4">
      <section className="card space-y-1">
        <h2 className="h-section">Dados</h2>
        <p>{[idade(paciente.data_nascimento), paciente.data_nascimento && `nascimento ${fmtData(paciente.data_nascimento)}`, paciente.sexo, paciente.profissao].filter(Boolean).join(' · ') || 'Sem dados pessoais.'}</p>
        <p className="text-ink-soft">{[paciente.telefone, paciente.email].filter(Boolean).join(' · ')}</p>
        {paciente.observacoes && <p className="whitespace-pre-wrap">{paciente.observacoes}</p>}
      </section>

      <Secao titulo="Queixas" n={queixas.length}>
        <ul className="space-y-2">{queixas.map(q => (
          <li key={q.id} className="flex flex-wrap items-start gap-2">
            <Chip tipo={tipoQueixa(q.status)}>{ROTULO_STATUS_QUEIXA[q.status]}</Chip>
            <span><b>{q.descricao}</b> <span className="text-ink-soft">
              {q.inicio ? `desde ${fmtData(q.inicio)}` : ''}{q.intensidade !== null ? ` · ${q.intensidade}/10` : ''}{q.resolvida_em ? ` · resolvida em ${fmtData(q.resolvida_em)}` : ''}</span>
              {q.observacoes && <span className="block">{q.observacoes}</span>}</span>
          </li>))}</ul>
      </Secao>

      <Secao titulo="Tudo o que foi prescrito (protocolos)" n={t.protocolos.length}>
        <ul className="space-y-4">{t.protocolos.map(p => (
          <li key={p.id} className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-bold text-lg">{p.nome}</h3>
              <Chip tipo={p.status === 'ativo' ? 'ok' : 'neutro'}>{ROTULO_STATUS_PROTOCOLO[p.status]}</Chip>
              <Chip tipo={tipoResultado(p.resultado)}>{ROTULO_RESULTADO[p.resultado]}</Chip>
            </div>
            <p className="text-sm text-ink-soft">{fmtData(p.inicio)} até {p.fim ? fmtData(p.fim) : 'agora'}{p.objetivo ? ` · Objetivo: ${p.objetivo}` : ''}</p>
            {p.observacoes && <p className="whitespace-pre-wrap">{p.observacoes}</p>}
            {p.itens_protocolo.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead><tr className="text-sm text-ink-soft border-b border-brand-line">
                    <th className="py-2 pr-3">Produto</th><th className="pr-3">Dosagem</th><th className="pr-3">Horário</th><th className="pr-3">Tempo</th><th>Situação</th>
                  </tr></thead>
                  <tbody>{p.itens_protocolo.map(i => (
                    <tr key={i.id} className="border-b border-brand-line/60 align-top">
                      <td className="py-2 pr-3"><b>{i.nome}</b><span className="block text-sm text-ink-soft">{ROTULO_TIPO[i.tipo]}</span>{i.orientacoes && <span className="block text-sm">{i.orientacoes}</span>}</td>
                      <td className="pr-3">{[i.dose, i.frequencia].filter(Boolean).join(' · ') || '—'}</td>
                      <td className="pr-3">{i.horario ?? '—'}</td>
                      <td className="pr-3">{i.duracao ?? '—'}<span className="block text-sm text-ink-soft">{i.inicio ? `desde ${fmtData(i.inicio)}` : ''}{i.fim ? ` até ${fmtData(i.fim)}` : ''}</span></td>
                      <td><span className="block">{ROTULO_STATUS_ITEM[i.status]}</span><Chip tipo={tipoResultado(i.resultado)}>{ROTULO_RESULTADO[i.resultado]}</Chip></td>
                    </tr>))}</tbody>
                </table>
              </div>
            )}
          </li>))}</ul>
      </Secao>

      <Secao titulo="Anamneses" n={t.anamneses.length}>
        <ul className="space-y-4">{t.anamneses.map(a => (
          <li key={a.id} className="space-y-1">
            <h3 className="font-bold">Anamnese de {fmtData(a.data)}</h3>
            {respostasLegiveis(a.dados, true).map(s => (
              <div key={s.titulo} className="space-y-1"><p className="font-semibold text-brand">{s.titulo}</p>
                {s.respostas.map((r, i) => <p key={i}><b>{r.rot}: </b><span className="whitespace-pre-wrap">{r.valor}</span></p>)}</div>
            ))}
            {a.observacoes && <p><b>Observações gerais: </b><span className="whitespace-pre-wrap">{a.observacoes}</span></p>}
          </li>))}</ul>
      </Secao>

      <Secao titulo="Consultas e evolução" n={t.consultas.length}>
        <ul className="space-y-4">{t.consultas.map(c => (
          <li key={c.id} className="space-y-1">
            <h3 className="font-bold">{fmtData(c.data)}{c.protocolo_id ? <span className="font-normal text-ink-soft"> · {t.protocolos.find(p => p.id === c.protocolo_id)?.nome}</span> : null}</h3>
            {([['resumo', 'Resumo'], ['o_que_mudou', 'O que mudou'], ['o_que_funcionou', 'O que funcionou'], ['o_que_deu_errado', 'O que não está funcionando'], ['proximos_passos', 'Próximos passos']] as const)
              .filter(([k]) => c[k]).map(([k, rot]) => <p key={k}><b>{rot}: </b><span className="whitespace-pre-wrap">{c[k]}</span></p>)}
          </li>))}</ul>
      </Secao>

      <Secao titulo="Exames" n={t.exames.length}>
        <ul className="space-y-4">{t.exames.map(ex => (
          <li key={ex.id} className="space-y-1">
            <h3 className="font-bold">{ex.nome} <span className="font-normal text-ink-soft">· {fmtData(ex.data_coleta)}{ex.laboratorio ? ` · ${ex.laboratorio}` : ''}</span></h3>
            {ex.resultados_exame.length > 0 && (
              <div className="overflow-x-auto"><table className="w-full text-left"><tbody>
                {ex.resultados_exame.map(r => (
                  <tr key={r.id} className="border-b border-brand-line/60">
                    <td className="py-1 pr-3 font-semibold">{r.parametro}</td><td className="pr-3">{r.valor ?? r.valor_texto ?? '—'} {r.unidade ?? ''}</td>
                    <td className="pr-3 text-ink-soft">{r.ref_min !== null || r.ref_max !== null ? `${r.ref_min ?? ''} – ${r.ref_max ?? ''}` : ''}</td><td><ChipValor r={r} /></td>
                  </tr>))}
              </tbody></table></div>
            )}
            {ex.observacoes && <p className="whitespace-pre-wrap">{ex.observacoes}</p>}
          </li>))}</ul>
      </Secao>

      <Secao titulo="Arquivos anexados" n={t.anexos.length}>
        <ul className="list-disc pl-6">{t.anexos.map(a => <li key={a.id}>{a.nome_arquivo} <span className="text-ink-soft">({fmtData(a.created_at.slice(0, 10))})</span></li>)}</ul>
      </Secao>
    </div>
  )
}
