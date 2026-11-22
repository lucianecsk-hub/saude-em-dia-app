export type Paciente = {
  id: string; nome: string; data_nascimento: string | null; sexo: string | null
  telefone: string | null; email: string | null; profissao: string | null
  observacoes: string | null; ativo: boolean; created_at: string
}
export type StatusQueixa = 'persiste' | 'melhorou' | 'resolvida'
export type Queixa = {
  id: string; paciente_id: string; descricao: string; inicio: string | null
  intensidade: number | null; status: StatusQueixa; resolvida_em: string | null
  observacoes: string | null; created_at: string
}
export type Anamnese = {
  id: string; paciente_id: string; data: string
  dados: Record<string, string>; observacoes: string | null
}
export type Exame = {
  id: string; paciente_id: string; nome: string; data_coleta: string
  laboratorio: string | null; observacoes: string | null
}
export type Resultado = {
  id: string; exame_id: string; parametro: string; valor: number | null
  valor_texto: string | null; unidade: string | null
  ref_min: number | null; ref_max: number | null
}
export type ResultadoComData = Resultado & { exames: { data_coleta: string; nome: string } }
export type ResultadoProtocolo = 'em_andamento' | 'funcionou' | 'parcial' | 'nao_funcionou'
export type Protocolo = {
  id: string; paciente_id: string; nome: string; objetivo: string | null
  inicio: string | null; fim: string | null
  status: 'ativo' | 'pausado' | 'encerrado'
  resultado: ResultadoProtocolo; observacoes: string | null
}
export type ItemProtocolo = {
  id: string; protocolo_id: string
  tipo: 'medicacao' | 'suplemento' | 'fitoterapico' | 'outro'
  nome: string; dose: string | null; frequencia: string | null; via: string | null
  inicio: string | null; fim: string | null
  horario: string | null; duracao: string | null; orientacoes: string | null
  status: 'ativo' | 'ajustado' | 'suspenso' | 'encerrado'
  resultado: 'em_avaliacao' | 'funcionou' | 'parcial' | 'nao_funcionou'
  observacoes: string | null
}
export type Consulta = {
  id: string; paciente_id: string; protocolo_id: string | null; data: string
  resumo: string | null; o_que_mudou: string | null; o_que_funcionou: string | null
  o_que_deu_errado: string | null; proximos_passos: string | null
}
export type Anexo = {
  id: string; paciente_id: string; exame_id: string | null; consulta_id: string | null
  nome_arquivo: string; storage_path: string; tipo_mime: string | null
  tamanho_bytes: number | null; created_at: string
}

export const ROTULO_STATUS_QUEIXA: Record<StatusQueixa, string> = {
  persiste: 'Persiste', melhorou: 'Melhorou', resolvida: 'Resolvida',
}
export const ROTULO_RESULTADO: Record<string, string> = {
  em_andamento: 'Em andamento', em_avaliacao: 'Em avaliação',
  funcionou: 'Funcionou', parcial: 'Funcionou em parte', nao_funcionou: 'Não funcionou',
}
export const ROTULO_TIPO: Record<string, string> = {
  medicacao: 'Medicação', suplemento: 'Suplemento', fitoterapico: 'Fitoterápico', outro: 'Outro',
}
export const ROTULO_STATUS_PROTOCOLO: Record<string, string> = {
  ativo: 'Ativo', pausado: 'Pausado', encerrado: 'Encerrado',
}
export const ROTULO_STATUS_ITEM: Record<string, string> = {
  ativo: 'Ativo', ajustado: 'Dose ajustada', suspenso: 'Suspenso', encerrado: 'Encerrado',
}

// Campos da folha de anamnese. Quando o seu modelo chegar, basta trocar esta lista.
export const CAMPOS_ANAMNESE: { chave: string; rotulo: string }[] = [
  { chave: 'queixa_principal', rotulo: 'Queixa principal' },
  { chave: 'historico_atual', rotulo: 'Histórico da queixa atual' },
  { chave: 'historico_pessoal', rotulo: 'Histórico pessoal de saúde' },
  { chave: 'historico_familiar', rotulo: 'Histórico familiar' },
  { chave: 'medicacoes_em_uso', rotulo: 'Medicações e suplementos em uso' },
  { chave: 'alergias', rotulo: 'Alergias e intolerâncias' },
  { chave: 'alimentacao', rotulo: 'Alimentação' },
  { chave: 'intestino', rotulo: 'Intestino' },
  { chave: 'sono', rotulo: 'Sono' },
  { chave: 'atividade_fisica', rotulo: 'Atividade física' },
  { chave: 'estresse_emocional', rotulo: 'Estresse e emocional' },
]
