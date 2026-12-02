import Link from 'next/link'
import { deleteSessionAction } from '@/app/actions/tournament'
import { DeleteButton } from '@/components/delete-button'

type Props = {
  sessions: { id: number; name: string; createdAt: Date }[]
  emptyText: string
  linkOnly?: boolean
}

function formatDate(date: Date) {
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function SessionList({ sessions, emptyText, linkOnly = false }: Props) {
  if (sessions.length === 0) return <p className="text-muted">{emptyText}</p>

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {sessions.map((session) => (
        <li
          key={session.id}
          className="flex flex-col justify-between gap-5 rounded-xl border border-foreground/10 bg-surface p-5 transition hover:border-primary/60"
        >
          <div>
            <p className="font-display text-xl font-bold">{session.name}</p>
            <p className="mt-1 text-sm text-muted">Dibuat {formatDate(session.createdAt)}</p>
          </div>
          <div className="flex items-center justify-between gap-3">
            <Link
              href={`/sessions/${session.id}`}
              className="font-semibold text-primary hover:underline"
            >
              Buka sesi
            </Link>
            {linkOnly ? null : (
              <DeleteButton
                label="Hapus sesi"
                confirmMessage={`Hapus sesi "${session.name}" beserta semua match-nya?`}
                onDelete={deleteSessionAction.bind(null, session.id)}
              />
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
