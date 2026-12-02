'use client'

import { useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import { Poster } from '@/components/poster'
import type { StandingRow } from '@/lib/scoring'

type Props = {
  sessionName: string
  standings: StandingRow[]
  matchNumbers: number[]
}

export function PosterDownload({ sessionName, standings, matchNumbers }: Props) {
  const posterRef = useRef<HTMLDivElement>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleDownload() {
    const node = posterRef.current
    if (!node) return

    setIsExporting(true)
    setError(null)
    try {
      const dataUrl = await toPng(node, { pixelRatio: 2, cacheBust: true })
      const fileSlug = sessionName.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      const link = document.createElement('a')
      link.download = `rekap-${fileSlug}.png`
      link.href = dataUrl
      link.click()
    } catch (exportError) {
      console.error('[poster-export]', exportError)
      setError('Poster gagal dibuat. Coba lagi.')
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={handleDownload}
        disabled={isExporting}
        className="rounded-md bg-primary px-5 py-2.5 font-semibold text-background hover:opacity-90 disabled:opacity-50"
      >
        {isExporting ? 'Membuat poster...' : 'Unduh poster PNG'}
      </button>
      {error ? (
        <p role="alert" className="text-sm text-primary">
          {error}
        </p>
      ) : null}
      <div aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-0 w-0 overflow-hidden">
        <Poster
          ref={posterRef}
          sessionName={sessionName}
          standings={standings}
          matchNumbers={matchNumbers}
        />
      </div>
    </div>
  )
}
