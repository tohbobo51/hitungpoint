import type { StandingEntry, StandingRow } from '@/lib/scoring'

type Props = {
  standings: StandingRow[]
  matchNumbers: number[]
  variant?: 'screen' | 'poster'
}

function formatEntry(entry: StandingEntry | undefined) {
  return entry ? `${entry.placement} / ${entry.kills} / ${entry.totalPoints}` : '-'
}

export function StandingsTable({ standings, matchNumbers, variant = 'screen' }: Props) {
  const isPoster = variant === 'poster'
  const cellClass = isPoster ? 'px-5 py-4 text-xl' : 'px-4 py-3 text-sm'

  return (
    <div className="overflow-x-auto rounded-xl border border-foreground/10">
      <table className={`w-full border-collapse text-left ${isPoster ? '' : 'min-w-[640px]'}`}>
        <caption className="sr-only">Klasemen sesi</caption>
        <thead className="bg-surface text-muted">
          <tr>
            <th scope="col" className={`${cellClass} font-medium`}>
              Pos
            </th>
            <th scope="col" className={`${cellClass} font-medium`}>
              Nama tim
            </th>
            {matchNumbers.map((matchNumber) => (
              <th key={matchNumber} scope="col" className={`${cellClass} text-center font-medium`}>
                Match {matchNumber}
                <span className="block text-xs text-muted">R / K / TP</span>
              </th>
            ))}
            <th scope="col" className={`${cellClass} text-center font-medium text-primary`}>
              Total
              <span className="block text-xs text-muted">PP / KP / TP</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {standings.map((row) => (
            <tr key={row.position} className="border-t border-foreground/10">
              <td className={`${cellClass} font-display font-bold`}>{row.position}</td>
              <td className={`${cellClass} font-semibold`}>{row.teamName}</td>
              {matchNumbers.map((matchNumber) => (
                <td key={matchNumber} className={`${cellClass} text-center tabular-nums`}>
                  {formatEntry(row.matches[matchNumber])}
                </td>
              ))}
              <td className={`${cellClass} text-center font-semibold text-primary tabular-nums`}>
                {row.placementPoints} / {row.killPoints} / {row.totalPoints}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
