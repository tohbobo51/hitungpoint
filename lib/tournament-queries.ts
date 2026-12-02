import { and, asc, desc, eq, inArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import { matchTeamResults, tournamentMatches, tournamentSessions } from '@/lib/db/schema'
import { computeStandings, scoreRow, type StandingRow, type StoredMatch } from '@/lib/scoring'

export type TournamentSession = typeof tournamentSessions.$inferSelect

export type SessionDetail = {
  session: TournamentSession
  matches: StoredMatch[]
  standings: StandingRow[]
}

export function listPublicSessions() {
  return db
    .select()
    .from(tournamentSessions)
    .where(eq(tournamentSessions.scope, 'public'))
    .orderBy(desc(tournamentSessions.createdAt))
}

export function listOwnedSessions(userId: string, scope: 'public' | 'private') {
  return db
    .select()
    .from(tournamentSessions)
    .where(and(eq(tournamentSessions.userId, userId), eq(tournamentSessions.scope, scope)))
    .orderBy(desc(tournamentSessions.createdAt))
}

export async function getSessionDetail(
  sessionId: number,
  viewerId: string | null,
): Promise<SessionDetail | null> {
  const [session] = await db
    .select()
    .from(tournamentSessions)
    .where(eq(tournamentSessions.id, sessionId))
    .limit(1)

  if (!session) return null
  if (session.scope === 'private' && session.userId !== viewerId) return null

  const matchRows = await db
    .select()
    .from(tournamentMatches)
    .where(
      and(
        eq(tournamentMatches.sessionId, sessionId),
        eq(tournamentMatches.userId, session.userId),
      ),
    )
    .orderBy(asc(tournamentMatches.matchNumber))

  const matchIds = matchRows.map((match) => match.id)
  const resultRows =
    matchIds.length === 0
      ? []
      : await db
          .select()
          .from(matchTeamResults)
          .where(
            and(
              eq(matchTeamResults.userId, session.userId),
              inArray(matchTeamResults.matchId, matchIds),
            ),
          )

  const matches: StoredMatch[] = matchRows.map((match) => ({
    matchNumber: match.matchNumber,
    rows: resultRows
      .filter((row) => row.matchId === match.id)
      .map((row) => scoreRow({ placement: row.placement, teamName: row.teamName, kills: row.kills }))
      .sort((a, b) => a.placement - b.placement),
  }))

  return { session, matches, standings: computeStandings(matches) }
}
