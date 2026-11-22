// Modelo da Ficha de Anamnese (baseado no documento da Luciane).
// Todas as respostas ficam em um objeto simples { chave: texto } salvo na coluna `dados`.
// Múltipla escolha: valores separados por "|". Para trocar perguntas, edite só este arquivo.

export type Item =
  | { t: 'sub'; rot: string }
  | { t: 'aviso'; rot: string }
  | { t: 'texto'; k: string; rot: string; longo?: boolean; tipo?: 'text' | 'date' | 'number' | 'tel' | 'email' }
  | { t: 'escolha'; k: string; rot: string; ops: string[]; detalhe?: string; detalheSe?: string }
  | { t: 'multi'; k: string; rot: string; ops: string[]; outro?: string }
  | { t: 'condicoes'; k: string; rot: string; linhas: string[] }
  | { t: 'meds'; k: string; rot: string; n: number }
  | { t: 'freq'; k: string; rot: string; linhas: string[]; ops: string[] }

export type Secao = { id: string; titulo: string; intro?: string; interna?: boolean; itens: Item[] }
export type Dados = Record<string, string>

const SN = ['Não', 'Sim']
const SNS = ['Não', 'Sim', 'Não sei']

export const MODELO: Secao[] = [
  {
    id: 'pessoais', titulo: '1. Dados pessoais',
    intro: 'Este formulário ajuda a conhecer melhor a saúde, a rotina e os objetivos, para que o atendimento seja pensado de forma individual. Todas as informações são confidenciais e serão usadas apenas para o acompanhamento. Responda com sinceridade: não existem respostas certas ou erradas.',
    itens: [
      { t: 'texto', k: 'nome', rot: 'Nome completo' },
      { t: 'texto', k: 'nascimento', rot: 'Data de nascimento', tipo: 'date' },
      { t: 'texto', k: 'idade', rot: 'Idade' },
      { t: 'texto', k: 'telefone', rot: 'Telefone / WhatsApp', tipo: 'tel' },
      { t: 'texto', k: 'email', rot: 'E-mail', tipo: 'email' },
      { t: 'texto', k: 'cidade_estado', rot: 'Cidade / Estado' },
      { t: 'escolha', k: 'estado_civil', rot: 'Estado civil', ops: ['Solteiro(a)', 'Casado(a)', 'União estável', 'Divorciado(a)', 'Viúvo(a)'] },
      { t: 'escolha', k: 'filhos', rot: 'Filhos', ops: SN, detalhe: 'Quantos e idades', detalheSe: 'Sim' },
      { t: 'texto', k: 'profissao', rot: 'Profissão / ocupação' },
      { t: 'escolha', k: 'rotina_trabalho', rot: 'Rotina de trabalho', ops: ['Tranquila', 'Moderada', 'Muito corrida / estressante'] },
      { t: 'texto', k: 'como_conheceu', rot: 'Como conheceu o trabalho?' },
    ],
  },
  {
    id: 'motivo', titulo: '2. Motivo do atendimento',
    itens: [
      { t: 'texto', k: 'queixa_principal', rot: 'Qual é a sua principal queixa ou objetivo?', longo: true },
      { t: 'texto', k: 'tempo_queixa', rot: 'Há quanto tempo isso acontece?' },
      { t: 'texto', k: 'ja_tentou', rot: 'O que já tentou para melhorar? Funcionou?', longo: true },
      { t: 'texto', k: 'impacto', rot: 'Em uma nota de 0 a 10, quanto isso afeta o seu dia a dia?', tipo: 'number' },
      { t: 'texto', k: 'expectativa', rot: 'O que você espera alcançar com o atendimento?', longo: true },
    ],
  },
  {
    id: 'historico', titulo: '3. Histórico de saúde',
    itens: [
      { t: 'condicoes', k: 'cond', rot: 'Condições que tem ou já teve. Se estiver em acompanhamento ou tratamento, descreva.', linhas: [
        'Alergias (respiratórias, alimentares, de pele)', 'Asma / bronquite / rinite', 'Problemas cardíacos / marca-passo', 'Pressão alta ou baixa',
        'Diabetes / alteração de glicemia', 'Colesterol / triglicerídeos alterados', 'Problemas de tireoide', 'Problemas hormonais',
        'Problemas gastrointestinais (gastrite, refluxo, intestino preso/solto)', 'Problemas hepáticos ou renais', 'Doenças autoimunes',
        'Epilepsia / convulsões', 'Enxaqueca / dores de cabeça frequentes', 'Dores musculares ou articulares', 'Problemas de pele',
        'Câncer (atual ou passado)', 'Doenças infecciosas relevantes', 'Outra condição',
      ] },
      { t: 'escolha', k: 'cirurgia', rot: 'Já realizou alguma cirurgia ou procedimento?', ops: SN, detalhe: 'Qual e quando', detalheSe: 'Sim' },
      { t: 'escolha', k: 'implantes', rot: 'Possui implantes ou próteses?', ops: SN, detalhe: 'Onde', detalheSe: 'Sim' },
      { t: 'escolha', k: 'acomp_medico', rot: 'Faz acompanhamento médico regularmente?', ops: SN, detalhe: 'Com qual especialidade', detalheSe: 'Sim' },
      { t: 'texto', k: 'ultimos_exames', rot: 'Data dos últimos exames de rotina' },
    ],
  },
  {
    id: 'medicamentos', titulo: '4. Medicamentos, suplementos e alergias',
    itens: [
      { t: 'escolha', k: 'med_continuo', rot: 'Usa algum medicamento de forma contínua?', ops: SN },
      { t: 'meds', k: 'meds', rot: 'Medicamentos em uso', n: 5 },
      { t: 'escolha', k: 'suplementos', rot: 'Usa suplementos, vitaminas, chás ou plantas medicinais?', ops: SN, detalhe: 'Quais', detalheSe: 'Sim' },
      { t: 'escolha', k: 'terapias', rot: 'Faz uso de outras terapias ou práticas complementares?', ops: SN, detalhe: 'Quais', detalheSe: 'Sim' },
      { t: 'escolha', k: 'alergia_subst', rot: 'Possui alergia a medicamentos, alimentos, cosméticos ou outras substâncias?', ops: SN, detalhe: 'Quais e qual reação', detalheSe: 'Sim' },
    ],
  },
  {
    id: 'familiar', titulo: '5. Histórico familiar',
    itens: [
      { t: 'multi', k: 'familiar', rot: 'Há casos na família (pais, irmãos, avós)?', ops: ['Diabetes', 'Hipertensão', 'Doenças cardíacas', 'Câncer', 'Problemas de tireoide', 'Doenças autoimunes', 'Depressão / ansiedade'], outro: 'Outros' },
      { t: 'texto', k: 'familiar_obs', rot: 'Observações', longo: true },
    ],
  },
  {
    id: 'habitos', titulo: '6. Hábitos de vida',
    itens: [
      { t: 'sub', rot: 'Alimentação' },
      { t: 'texto', k: 'refeicoes', rot: 'Quantas refeições faz por dia?' },
      { t: 'escolha', k: 'alimentacao', rot: 'Como você descreveria sua alimentação?', ops: ['Equilibrada', 'Razoável', 'Precisa melhorar'] },
      { t: 'multi', k: 'consome', rot: 'Consome com frequência', ops: ['Doces e açúcar', 'Frituras', 'Industrializados', 'Embutidos', 'Leite e derivados', 'Massas e pães', 'Frutas', 'Verduras e legumes', 'Cereais integrais', 'Refrigerante / sucos prontos'] },
      { t: 'escolha', k: 'restricao', rot: 'Restrição ou intolerância alimentar?', ops: SN, detalhe: 'Qual', detalheSe: 'Sim' },
      { t: 'escolha', k: 'hidratacao', rot: 'Hidratação (copos de água por dia)', ops: ['Menos de 4', '4 a 6', '7 a 8', 'Mais de 8'] },
      { t: 'escolha', k: 'intestino', rot: 'Funcionamento do intestino', ops: ['Todos os dias', '3 a 4 vezes por semana', '1 a 2 vezes por semana', 'Irregular'] },
      { t: 'escolha', k: 'inchaco', rot: 'Sente a barriga inchada, gases ou desconforto abdominal depois de comer?', ops: ['Não', 'Às vezes', 'Frequentemente'] },
      { t: 'texto', k: 'inchaco_quais', rot: 'Se sim, com quais alimentos ou refeições isso é mais comum?' },
      { t: 'escolha', k: 'gluten', rot: 'Percebe piora ao consumir glúten (pão, massas, bolos, biscoitos)?', ops: SNS },
      { t: 'escolha', k: 'leite', rot: 'Percebe piora ao consumir leite e derivados (queijo, iogurte, requeijão)?', ops: SNS },
      { t: 'texto', k: 'sintomas_refeicao', rot: 'Outros sintomas após as refeições (azia, refluxo, náusea, sonolência, dor)', longo: true },
      { t: 'sub', rot: 'Sono' },
      { t: 'texto', k: 'horas_sono', rot: 'Horas de sono por noite' },
      { t: 'escolha', k: 'qualidade_sono', rot: 'Qualidade do sono', ops: ['Boa', 'Regular', 'Ruim'] },
      { t: 'escolha', k: 'dificuldade_dormir', rot: 'Dificuldade para dormir ou acordar durante a noite?', ops: SN },
      { t: 'sub', rot: 'Atividade física' },
      { t: 'escolha', k: 'atividade', rot: 'Pratica atividade física?', ops: ['Não', '1 a 2x por semana', '3 a 4x por semana', '5x ou mais por semana'] },
      { t: 'texto', k: 'atividade_quais', rot: 'Qual(is)?' },
      { t: 'sub', rot: 'Outros hábitos' },
      { t: 'escolha', k: 'fuma', rot: 'Fuma?', ops: SN, detalhe: 'Quantos por dia', detalheSe: 'Sim' },
      { t: 'escolha', k: 'alcool', rot: 'Consome álcool?', ops: ['Não', 'Socialmente', 'Frequentemente'] },
      { t: 'texto', k: 'tela', rot: 'Tempo diário de tela (celular, TV, computador), em horas' },
      { t: 'escolha', k: 'sol', rot: 'Exposição ao sol / uso de protetor solar', ops: ['Diário', 'Às vezes', 'Raramente'] },
      { t: 'texto', k: 'peso', rot: 'Peso atual (kg)' },
      { t: 'texto', k: 'altura', rot: 'Altura (m)' },
      { t: 'escolha', k: 'sente_peso', rot: 'Como você se sente em relação ao seu peso?', ops: ['Abaixo do ideal', 'Adequado', 'Acima do ideal'] },
    ],
  },
  {
    id: 'mulher', titulo: '7. Saúde da mulher (preencha se for o caso)',
    itens: [
      { t: 'escolha', k: 'gravida', rot: 'Está grávida?', ops: SN, detalhe: 'Semanas', detalheSe: 'Sim' },
      { t: 'escolha', k: 'amamentando', rot: 'Está amamentando?', ops: SN },
      { t: 'escolha', k: 'tenta_engravidar', rot: 'Tenta engravidar?', ops: SN },
      { t: 'escolha', k: 'ciclo', rot: 'Ciclo menstrual', ops: ['Regular', 'Irregular', 'Não menstrua (menopausa / outro)'] },
      { t: 'escolha', k: 'colicas_tpm', rot: 'Cólicas ou TPM intensas?', ops: SN },
      { t: 'escolha', k: 'contraceptivo', rot: 'Usa método contraceptivo?', ops: SN, detalhe: 'Qual', detalheSe: 'Sim' },
      { t: 'texto', k: 'ultima_menstruacao', rot: 'Data da última menstruação', tipo: 'date' },
      { t: 'escolha', k: 'caloroes', rot: 'Sente calorões?', ops: SN },
      { t: 'texto', k: 'caloroes_desc', rot: 'Se sim, descreva como são (intensidade, duração, suor, rubor, palpitação)', longo: true },
      { t: 'multi', k: 'caloroes_horario', rot: 'Em quais horários costumam acontecer?', ops: ['Manhã', 'Tarde', 'Noite', 'Madrugada', 'Sem horário definido'] },
      { t: 'texto', k: 'caloroes_vezes', rot: 'Quantas vezes ao dia, aproximadamente?' },
    ],
  },
  {
    id: 'emocional', titulo: '8. Saúde emocional e bem-estar',
    itens: [
      { t: 'escolha', k: 'estresse', rot: 'Como você avalia seu nível de estresse atual?', ops: ['Baixo', 'Moderado', 'Alto'] },
      { t: 'freq', k: 'sensacoes', rot: 'Com que frequência sente', ops: ['Nunca', 'Às vezes', 'Frequentemente'], linhas: [
        'Ansiedade', 'Tristeza ou desânimo', 'Irritabilidade', 'Cansaço excessivo', 'Dificuldade de concentração', 'Pensamentos acelerados',
      ] },
      { t: 'escolha', k: 'psico', rot: 'Faz ou já fez acompanhamento psicológico ou psiquiátrico?', ops: SN },
      { t: 'escolha', k: 'psico_atual', rot: 'Se sim, atualmente?', ops: ['Sim', 'Não'] },
      { t: 'texto', k: 'situacao_marcante', rot: 'Passou por alguma situação marcante recentemente (mudança, perda, mudança de trabalho etc.) que queira compartilhar?', longo: true },
      { t: 'texto', k: 'alegria', rot: 'O que lhe traz alegria e relaxamento hoje?', longo: true },
    ],
  },
  {
    id: 'sintomas', titulo: '9. Sintomas mais comuns',
    itens: [
      { t: 'aviso', rot: 'Marque todos os sintomas que você sente com frequência.' },
      { t: 'multi', k: 'sint_todos', rot: 'Para todos', ops: [
        'Cansaço ou falta de energia', 'Dificuldade para dormir / sono não reparador', 'Dores de cabeça', 'Dores musculares ou articulares', 'Queda de cabelo',
        'Pele seca ou sem viço', 'Unhas fracas', 'Ansiedade', 'Irritabilidade ou oscilações de humor', 'Tristeza ou desânimo', 'Esquecimento ou dificuldade de concentração',
        'Palpitações', 'Tontura', 'Ganho ou perda de peso sem causa clara', 'Retenção de líquido / inchaço', 'Queda da libido'] },
      { t: 'multi', k: 'sint_mulheres', rot: 'Mais comuns em mulheres', ops: [
        'Calorões e suor noturno', 'Ciclo menstrual irregular', 'TPM intensa', 'Cólicas fortes', 'Fluxo menstrual muito intenso ou muito fraco', 'Sensibilidade ou dor nas mamas',
        'Ressecamento vaginal', 'Desconforto ou dor nas relações', 'Infecções urinárias ou candidíase de repetição', 'Acne hormonal', 'Dificuldade para engravidar'] },
      { t: 'multi', k: 'sint_homens', rot: 'Mais comuns em homens', ops: [
        'Dificuldade de ereção', 'Diminuição de massa muscular', 'Aumento de gordura abdominal', 'Falta de motivação ou disposição', 'Vontade de urinar com frequência ou à noite',
        'Jato urinário fraco', 'Queda de cabelo com entradas', 'Roncos ou pausas na respiração durante o sono'] },
      { t: 'texto', k: 'sint_outros', rot: 'Outros sintomas que não estão na lista', longo: true },
    ],
  },
  {
    id: 'obs', titulo: '10. Observações adicionais',
    itens: [{ t: 'texto', k: 'obs_adicionais', rot: 'Há algo mais que você considera importante que eu saiba?', longo: true }],
  },
  {
    id: 'termo', titulo: '11. Termo de ciência',
    itens: [
      { t: 'multi', k: 'termo', rot: 'Declarações', ops: [
        'Declaro que as informações acima são verdadeiras e completas, e me responsabilizo por elas.',
        'Estou ciente de que o atendimento é um acompanhamento complementar e não substitui consulta, diagnóstico ou tratamento médico, nem a orientação de outros profissionais de saúde que me acompanham.',
        'Autorizo o uso destas informações, de forma confidencial, exclusivamente para o planejamento do meu atendimento.'] },
      { t: 'texto', k: 'local_data', rot: 'Local e data' },
    ],
  },
  {
    id: 'interna', titulo: 'Anotações da profissional (uso interno)', interna: true,
    itens: [
      { t: 'texto', k: 'avaliacao_inicial', rot: 'Avaliação inicial', longo: true },
      { t: 'texto', k: 'plano_condutas', rot: 'Plano / condutas sugeridas', longo: true },
      { t: 'texto', k: 'retorno_previsto', rot: 'Retorno previsto para', tipo: 'date' },
    ],
  },
]

export const lista = (v: string | undefined): string[] => (v ? v.split('|').filter(Boolean) : [])
export const MULTI_OUTRO = (k: string) => `${k}__outro`
export const DETALHE = (k: string) => `${k}__det`
export const CELULA = (k: string, i: number) => `${k}__${i}`
export const CELULA_OBS = (k: string, i: number) => `${k}__${i}_obs`
export const MED = (k: string, i: number, c: 'med' | 'dose' | 'freq' | 'presc') => `${k}__${i}_${c}`

export type Resposta = { rot: string; valor: string }

// Só o que foi respondido, em texto legível (para telas de leitura e histórico).
export function respostasLegiveis(d: Dados, incluirInterna = true): { titulo: string; respostas: Resposta[] }[] {
  const out: { titulo: string; respostas: Resposta[] }[] = []
  for (const s of MODELO) {
    if (s.interna && !incluirInterna) continue
    const r: Resposta[] = []
    for (const it of s.itens) {
      if (it.t === 'sub' || it.t === 'aviso') continue
      if (it.t === 'texto') { if (d[it.k]) r.push({ rot: it.rot, valor: d[it.k] }) }
      else if (it.t === 'escolha') {
        if (d[it.k]) r.push({ rot: it.rot, valor: d[it.k] + (d[DETALHE(it.k)] ? ` – ${it.detalhe ?? ''}: ${d[DETALHE(it.k)]}` : '') })
      } else if (it.t === 'multi') {
        const v = [...lista(d[it.k]), ...(d[MULTI_OUTRO(it.k)] ? [`${it.outro ?? 'Outros'}: ${d[MULTI_OUTRO(it.k)]}`] : [])]
        if (v.length) r.push({ rot: it.rot, valor: v.join('; ') })
      } else if (it.t === 'condicoes') {
        const v = it.linhas.map((l, i) => (d[CELULA(it.k, i)] === 'Sim' ? `${l}${d[CELULA_OBS(it.k, i)] ? ` (${d[CELULA_OBS(it.k, i)]})` : ''}` : '')).filter(Boolean)
        if (v.length) r.push({ rot: 'Condições de saúde (marcadas "Sim")', valor: v.join('; ') })
      } else if (it.t === 'meds') {
        const v = Array.from({ length: it.n }, (_, i) => i).filter(i => d[MED(it.k, i, 'med')]).map(i =>
          [d[MED(it.k, i, 'med')], d[MED(it.k, i, 'dose')], d[MED(it.k, i, 'freq')], d[MED(it.k, i, 'presc')] && `prescrito por médico: ${d[MED(it.k, i, 'presc')]}`].filter(Boolean).join(', '))
        if (v.length) r.push({ rot: it.rot, valor: v.join('; ') })
      } else if (it.t === 'freq') {
        const v = it.linhas.map((l, i) => (d[CELULA(it.k, i)] ? `${l}: ${d[CELULA(it.k, i)]}` : '')).filter(Boolean)
        if (v.length) r.push({ rot: it.rot, valor: v.join('; ') })
      }
    }
    if (r.length) out.push({ titulo: s.titulo, respostas: r })
  }
  return out
}
