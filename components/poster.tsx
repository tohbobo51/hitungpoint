import Image from 'next/image'
import type { Ref } from 'react'
import { StandingsTable } from '@/components/standings-table'
import type { StandingRow } from '@/lib/scoring'

type Props = {
  ref?: Ref<HTMLDivElement>
  sessionName: string
  standings: StandingRow[]
  matchNumbers: number[]
}

export function Poster({ ref, sessionName, standings, matchNumbers }: Props) {
  const podium = standings.slice(0, 3)

  return (
    <div ref={ref} className="relative w-[1080px] overflow-hidden bg-background px-16 py-14 text-foreground">
      <Image src="/images/battle-bg.png" alt="" fill sizes="1080px" className="object-cover opacity-30" />
      <div className="relative">
        <header className="text-center">
          <p className="font-display text-2xl font-semibold tracking-[0.35em] text-primary uppercase">
            Free Fire
          </p>
          <h2 className="mt-3 font-display text-7xl leading-none font-bold uppercase">
            Rekapitulasi Poin Turnamen
          </h2>
          <p className="mt-5 font-display text-3xl text-muted uppercase">Sesi {sessionName}</p>
        </header>

        <ol className="mt-12 grid grid-cols-3 gap-6">
          {podium.map((team) => (
            <li
              key={team.position}
              className={`rounded-2xl border p-6 text-center ${
                team.position === 1 ? 'border-primary bg-primary/15' : 'border-foreground/25 bg-surface'
              }`}
            >
              <p className="font-display text-6xl font-bold text-primary">{team.position}</p>
              <p className="mt-2 truncate text-2xl font-bold">{team.teamName}</p>
              <p className="mt-4 font-display text-4xl font-bold text-primary">{team.totalPoints} TP</p>
              <p className="mt-1 text-lg text-muted">
                {team.placementPoints} PP / {team.killPoints} KP
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-12">
          <StandingsTable standings={standings} matchNumbers={matchNumbers} variant="poster" />
        </div>

        <footer className="mt-10 text-center text-lg leading-relaxed text-muted">
          Placement: 1 = 12, 2 = 9, 3 = 8, 4 = 7, 5 = 6, 6 = 5, 7 = 4, 8 = 3, 9 = 2, 10 = 1. Kill = 1
          poin per kill. Urutan seri: total kill, lalu rank terbaik di match 3.
        </footer>
      </div>
    </div>
  )
}
