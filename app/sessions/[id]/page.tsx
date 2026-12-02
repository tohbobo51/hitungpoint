import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { deleteMatchAction } from '@/app/actions/tournament'
import { DeleteButton } from '@/components/delete-button'
import { MatchEditor } from '@/components/match-editor'
import { PosterDownload } from '@/components/poster-download'
import { StandingsTable } from '@/components/standings-table'
import { MAX_MATCH_NUMBER } from '@/lib/scoring'
import { getCurrentUser } from '@/lib/session'
import { getSessionDetail } from '@/lib/tournament-queries'

type Props = { params: Promise<{ id: string }> }

export default function SessionPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-6xl px-4 py-10 text-muted">Memuat sesi...</p>}>
      <SessionContent params={params} />
    </Suspense>
  )
}

async function SessionContent({ params }: Props) {
  const { id } = await params
  const sessionId = Number(id)
  if (!Number.isInteger(sessionId) || sessionId <= 0) notFound()

  const user = await getCurrentUser()
  const detail = await getSessionDetail(sessionId, user?.id ?? null)
  if (!detail) notFound()

  const { session, matches, standings } = detail
  const isOwner = user?.id === session.userId
  const matchNumbers = matches.map((match) => match.matchNumber)
  const suggestedMatchNumber = Math.min(Math.max(0, ...matchNumbers) + 1, MAX_MATCH_NUMBER)

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-widest text-primary uppercase">
            {session.scope === 'public' ? 'Sesi publik' : 'Sesi privat'}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold uppercase md:text-5xl">
            {session.name}
          </h1>
          <p className="mt-2 text-muted">{matches.length} match tercatat</p>
        </div>
        {standings.length > 0 ? (
          <PosterDownload
            sessionName={session.name}
            standings={standings}
            matchNumbers={matchNumbers}
          />
        ) : null}
      </div>

      <section aria-labelledby="standings-heading" className="mt-10">
        <h2 id="standings-heading" className="font-display text-2xl font-bold uppercase">
          Klasemen
        </h2>
        {standings.length === 0 ? (
          <p className="mt-4 text-muted">Belum ada hasil match.</p>
        ) : (
          <div className="mt-5">
            <StandingsTable standings={standings} matchNumbers={matchNumbers} />
          </div>
        )}
        <p className="mt-4 text-sm text-muted">
          Format sel: rank / kill / total poin match. Kolom total: PP / KP / TP. Urutan seri: total
          kill, lalu rank terbaik di match 3.
        </p>
      </section>

      {isOwner ? (
        <>
          <MatchEditor sessionId={sessionId} suggestedMatchNumber={suggestedMatchNumber} />

          {matches.length > 0 ? (
            <section aria-labelledby="saved-matches-heading" className="mt-10">
              <h2 id="saved-matches-heading" className="font-display text-2xl font-bold uppercase">
                Match Tersimpan
              </h2>
              <ul className="mt-5 divide-y divide-foreground/10 rounded-xl border border-foreground/10 bg-surface">
                {matches.map((match) => (
                  <li
                    key={match.matchNumber}
                    className="flex items-center justify-between gap-4 px-5 py-4"
                  >
                    <span className="font-semibold">
                      Match {match.matchNumber}
                      <span className="ml-2 text-sm font-normal text-muted">
                        {match.rows.length} tim
                      </span>
                    </span>
                    <DeleteButton
                      label="Hapus"
                      confirmMessage={`Hapus match ${match.matchNumber} dari sesi ini?`}
                      onDelete={deleteMatchAction.bind(null, sessionId, match.matchNumber)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : null}
    </main>
  )
}
