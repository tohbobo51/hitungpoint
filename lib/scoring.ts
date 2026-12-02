export const MAX_TEAMS_PER_MATCH = 12
export const MAX_MATCH_NUMBER = 10

const PLACEMENT_POINTS = [12, 9, 8, 7, 6, 5, 4, 3, 2, 1]

export type MatchRowInput = {
  placement: number
  teamName: string
  kills: number
}

export type ScoredRow = MatchRowInput & {
  teamKey: string
  placementPoints: number
  killPoints: number
  totalPoints: number
}

export type StoredMatch = {
  matchNumber: number
  rows: ScoredRow[]
}

export type StandingEntry = {
  placement: number
  kills: number
  totalPoints: number
}

export type StandingRow = {
  position: number
  teamName: string
  placementPoints: number
  killPoints: number
  totalPoints: number
  matches: Record<number, StandingEntry | undefined>
}

export function placementPointsFor(placement: number) {
  return PLACEMENT_POINTS[placement - 1] ?? 0
}

export function teamKeyOf(teamName: string) {
  return teamName.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function scoreRow(input: MatchRowInput): ScoredRow {
  const placementPoints = placementPointsFor(input.placement)
  return {
    placement: input.placement,
    teamName: input.teamName.trim(),
    kills: input.kills,
    teamKey: teamKeyOf(input.teamName),
    placementPoints,
    killPoints: input.kills,
    totalPoints: placementPoints + input.kills,
  }
}

export function validateMatchRows(rows: MatchRowInput[]): string | null {
  if (rows.length === 0) return 'Isi minimal satu tim.'
  if (rows.length > MAX_TEAMS_PER_MATCH) return `Maksimal ${MAX_TEAMS_PER_MATCH} tim per match.`
  if (rows.some((row) => teamKeyOf(row.teamName) === '')) return 'Nama tim wajib diisi.'
  if (new Set(rows.map((row) => row.placement)).size !== rows.length) {
    return 'Rank tidak boleh sama dalam satu match.'
  }
  if (new Set(rows.map((row) => teamKeyOf(row.teamName))).size !== rows.length) {
    return 'Nama tim tidak boleh sama dalam satu match.'
  }
  return null
}

export function computeStandings(matches: StoredMatch[]): StandingRow[] {
  const teams = new Map<string, Omit<StandingRow, 'position'>>()

  for (const match of matches) {
    for (const row of match.rows) {
      const team = teams.get(row.teamKey) ?? {
        teamName: row.teamName,
        placementPoints: 0,
        killPoints: 0,
        totalPoints: 0,
        matches: {},
      }
      team.placementPoints += row.placementPoints
      team.killPoints += row.killPoints
      team.totalPoints += row.totalPoints
      team.matches[match.matchNumber] = {
        placement: row.placement,
        kills: row.kills,
        totalPoints: row.totalPoints,
      }
      teams.set(row.teamKey, team)
    }
  }

  const thirdMatchPlacement = (team: Omit<StandingRow, 'position'>) =>
    team.matches[3]?.placement ?? Number.POSITIVE_INFINITY

  return [...teams.values()]
    .sort(
      (a, b) =>
        b.totalPoints - a.totalPoints ||
        b.killPoints - a.killPoints ||
        thirdMatchPlacement(a) - thirdMatchPlacement(b),
    )
    .map((team, index) => ({ position: index + 1, ...team }))
}
