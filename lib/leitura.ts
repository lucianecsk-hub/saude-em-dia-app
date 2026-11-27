// Formato devolvido pela leitura automática de exames.
export type ExameLido = {
  nome_paciente: string
  nome_exame: string
  data_coleta: string // AAAA-MM-DD, ou vazio se não encontrada
  laboratorio: string
  avisos: string
  resultados: {
    parametro: string
    valor: string
    valor_no_exame: string
    unidade: string
    ref_min: string
    ref_max: string
    referencia_no_exame: string
  }[]
}
export type RespostaLeitura = { exame: ExameLido; custo_usd: number | null; modelo: string }
