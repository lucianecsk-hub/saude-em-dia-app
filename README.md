# 🌿 Hashimoto Map

**Seu mapa de saúde integrativa para Hashimoto e inflamação crônica.**

Um app acolhedor e motivador para acompanhar sua jornada com Hashimoto, com foco em evolução e medicina integrativa.

---

## ✨ Funcionalidades

- **Registro diário de sintomas** — lista completa de sintomas de Hashimoto
- **Controle de energia e humor** — escala visual de 1 a 10
- **Registro de peso** com gráfico de evolução
- **Foto da refeição** para registro visual alimentar
- **Exames com análise integrativa** — valores de referência diferentes do convencional
  - Ferritina mínima: **70 ng/mL** (vs 12 convencional)
  - TSH ideal: **0.5–2.5** (vs 0.4–4.0)
  - Vitamina D: **50–80 ng/mL**
  - E muito mais...
- **Gráficos de evolução** — sintomas, energia, peso ao longo do tempo
- **Streak de registros** — celebra consistência
- **Guia alimentar anti-inflamatório** com suplementação para Hashimoto

---

## 🚀 Setup

### 1. Clone e instale

```bash
git clone https://github.com/lucianecsk-hub/hashimoto-map
cd hashimoto-map
npm install
```

### 2. Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. No SQL Editor, execute o conteúdo de `supabase-schema.sql`
3. Ative Email Auth em Authentication > Providers

### 3. Variáveis de ambiente

Crie `.env.local` baseado em `.env.local.example`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_anon_key
```

### 4. Rodar localmente

```bash
npm run dev
```

---

## 🌐 Deploy no Vercel

1. Conecte o repositório no [vercel.com](https://vercel.com)
2. Adicione as variáveis de ambiente no painel do Vercel
3. Deploy automático a cada push na `main`

---

## 📊 Referências Integrativas Usadas

| Exame | Convencional | Integrativo |
|-------|-------------|-------------|
| Ferritina | ≥ 12 ng/mL | ≥ 70 ng/mL |
| TSH | 0.4–4.0 | 0.5–2.5 |
| T3 Livre | 2.3–4.2 | 3.2–4.2 |
| Vitamina D | ≥ 20 ng/mL | 50–80 ng/mL |
| Vitamina B12 | ≥ 200 pg/mL | ≥ 500 pg/mL |
| PCR | < 5.0 mg/L | < 1.0 mg/L |

---

## 💙 Sobre o Projeto

Hashimoto Map foi criado com empatia para quem sabe que conviver com Hashimoto é uma jornada não-linear. O app foca em **mostrar evolução**, não apenas o que está ruim.

> "Você é mais que seus números. Cada dia registrado é um passo em direção ao entendimento."

---

*Stack: Next.js 14 · TypeScript · Tailwind CSS · Supabase · Recharts*
