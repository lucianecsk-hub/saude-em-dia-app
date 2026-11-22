# Saúde em Dia

App para acompanhar pacientes: ficha completa, anamnese, queixas, exames com gráficos,
protocolos (medicação e suplementação com dose, horário e tempo de uso), consultas e arquivos.
Gera PDF do relatório e da folha de protocolo para o paciente.

## Rodar
```bash
npm install
cp .env.local.example .env.local   # preencha a URL e a chave pública do Supabase
npm run dev
```

## Publicação (Vercel)
Em Settings → Environment Variables, defina:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (chave pública)

## Banco (Supabase, projeto "saude-em-dia")
Tabelas com segurança por linha: pacientes, anamneses, queixas, exames, resultados_exame,
protocolos, itens_protocolo, consultas, anexos. Bucket privado `exames` (PDF/imagens até 20 MB).

## PDF
Em "Gerar PDF" ou "Imprimir protocolo", use Imprimir e escolha "Salvar como PDF".
