import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { SessionList } from '@/components/session-list'
import { listPublicSessions } from '@/lib/tournament-queries'

async function PublicSessions() {
  const sessions = await listPublicSessions()
  return <SessionList sessions={sessions} emptyText="Belum ada sesi publik." linkOnly />
}

export default function HomePage() {
  return (
    <main>
      <section className="relative isolate overflow-hidden border-b border-foreground/10">
        <Image
          src="/images/battle-bg.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover opacity-40"
        />
        <div className="mx-auto max-w-6xl px-4 py-20 md:py-28">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.3em] text-primary">
            Free Fire Tournament
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl leading-none font-bold text-balance uppercase md:text-7xl">
            Rekap poin turnamen dari screenshot ke klasemen
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-muted">
            Klasemen dihitung otomatis dari rank dan kill setiap match. Hasil akhirnya bisa diunduh
            sebagai poster PNG.
          </p>
        </div>
      </section>

      <section aria-labelledby="public-sessions-heading" className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="public-sessions-heading" className="font-display text-2xl font-bold uppercase">
            Sesi Publik
          </h2>
          <Link href="/sign-in" className="text-sm font-semibold text-primary hover:underline">
            Masuk untuk membuat sesi
          </Link>
        </div>
        <div className="mt-6">
          <Suspense fallback={<p className="text-muted">Memuat sesi...</p>}>
            <PublicSessions />
          </Suspense>
        </div>
      </section>
    </main>
  )
}
