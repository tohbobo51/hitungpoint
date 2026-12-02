import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { CreateSessionForm } from '@/components/create-session-form'
import { SessionList } from '@/components/session-list'
import { getCurrentUser } from '@/lib/session'
import { listOwnedSessions } from '@/lib/tournament-queries'

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-6xl px-4 py-10 text-muted">Memuat...</p>}>
      <AdminContent />
    </Suspense>
  )
}

async function AdminContent() {
  const user = await getCurrentUser()
  if (!user) redirect('/sign-in')
  if (user.role !== 'admin') redirect('/hitung')

  const sessions = await listOwnedSessions(user.id, 'public')

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <p className="text-sm font-semibold tracking-widest text-primary uppercase">Admin</p>
      <h1 className="mt-2 font-display text-4xl font-bold uppercase md:text-5xl">Sesi Publik</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Sesi yang dibuat di sini tampil di beranda dan bisa dilihat semua orang. Buka sesi untuk
        menambahkan hasil match.
      </p>

      <div className="mt-8">
        <CreateSessionForm scope="public" />
      </div>

      <div className="mt-8">
        <SessionList sessions={sessions} emptyText="Belum ada sesi publik. Buat sesi pertama di atas." />
      </div>
    </main>
  )
}
