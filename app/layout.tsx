import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Hashimoto Map — Seu Mapa de Saúde Integrativa',
  description: 'Acompanhe sua jornada com Hashimoto com empatia, ciência integrativa e evolução visual.',
  manifest: '/manifest.json',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  )
}
