import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { CreateSessionForm } from '@/components/create-session-form'
import { SessionList } from '@/components/session-list'
import { getCurrentUser } from '@/lib/session'
import { listOwnedSessions } from '@/lib/tournament-queries'

export default function PrivateCalculatorPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-6xl px-4 py-10 text-muted">Memuat...</p>}>
      <PrivateCalculatorContent />
    </Suspense>
  )
}

async function PrivateCalculatorContent() {
  const user = await getCurrentUser()
  if (!user) redirect('/sign-in')

  const sessions = await listOwnedSessions(user.id, 'private')

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <p className="text-sm font-semibold tracking-widest text-primary uppercase">Hitung Saya</p>
      <h1 className="mt-2 font-display text-4xl font-bold uppercase md:text-5xl">Sesi Privat</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Sesi di halaman ini hanya bisa dilihat oleh Anda. Isi hasil match secara manual atau dengan
        membaca screenshot memakai AI.
      </p>

      <div className="mt-8">
        <CreateSessionForm scope="private" />
      </div>

      <div className="mt-8">
        <SessionList sessions={sessions} emptyText="Belum ada sesi privat. Buat sesi pertama di atas." />
      </div>
    </main>
  )
}
