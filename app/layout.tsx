import type { Metadata, Viewport } from 'next'
import { Suspense } from 'react'
import { Inter, Oxanium } from 'next/font/google'
import { SiteHeader } from '@/components/site-header'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const oxanium = Oxanium({ subsets: ['latin'], variable: '--font-oxanium' })

export const metadata: Metadata = {
  title: 'Hitung Poin Turnamen Free Fire',
  description:
    'Rekap poin turnamen Free Fire dari screenshot hasil match, lengkap dengan klasemen otomatis dan poster PNG.',
}

export const viewport: Viewport = {
  themeColor: '#0a0c10',
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${inter.variable} ${oxanium.variable} bg-background`}>
      <body className="min-h-screen font-sans text-foreground antialiased">
        <Suspense fallback={null}>
          <SiteHeader />
        </Suspense>
        {children}
      </body>
    </html>
  )
}
