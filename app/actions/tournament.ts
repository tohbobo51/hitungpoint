'use server'

import { revalidatePath } from 'next/cache'
import { and, eq, inArray } from 'drizzle-orm'
import { z } from 'zod'
import type { ActionResult } from '@/lib/action-result'
import { db } from '@/lib/db'
import { matchTeamResults, tournamentMatches, tournamentSessions } from '@/lib/db/schema'
import { parseMatchScreenshots } from '@/lib/parse-screenshot'
import { getCurrentUser, type CurrentUser } from '@/lib/session'
import {
  MAX_MATCH_NUMBER,
  MAX_TEAMS_PER_MATCH,
  scoreRow,
  teamKeyOf,
  validateMatchRows,
  type MatchRowInput,
} from '@/lib/scoring'

const MAX_SCREENSHOT_BYTES = 8 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_SCREENSHOTS = 2

const sessionNameSchema = z.string().trim().min(2).max(60)

const matchRowSchema = z.object({
  placement: z.number().int().min(1).max(MAX_TEAMS_PER_MATCH),
  teamName: z.string().trim().min(1).max(60),
  kills: z.number().int().min(0).max(999),
})

const saveMatchSchema = z.object({
  sessionId: z.number().int().positive(),
  matchNumber: z.number().int().min(1).max(MAX_MATCH_NUMBER),
  rows: z.array(matchRowSchema).min(1).max(MAX_TEAMS_PER_MATCH),
})

export type SaveMatchInput = z.infer<typeof saveMatchSchema>

const success: ActionResult = { ok: true, data: null }

function fail(error: string): ActionResult<never> {
  return { ok: false, error }
}

function revalidateTournamentPaths(sessionId?: number) {
  revalidatePath('/')
  revalidatePath('/admin')
  revalidatePath('/hitung')
  if (sessionId) revalidatePath(`/sessions/${sessionId}`)
}

async function findOwnedSession(sessionId: number, user: CurrentUser) {
  const [session] = await db
    .select()
    .from(tournamentSessions)
    .where(and(eq(tournamentSessions.id, sessionId), eq(tournamentSessions.userId, user.id)))
    .limit(1)
  return session ?? null
}

export async function createSessionAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const user = await getCurrentUser()
  if (!user) return fail('Silakan masuk terlebih dahulu.')

  const parsedName = sessionNameSchema.safeParse(formData.get('name'))
  if (!parsedName.success) return fail('Nama sesi wajib diisi (2 sampai 60 karakter).')

  const requestedPublic = formData.get('scope') === 'public'
  if (requestedPublic && user.role !== 'admin') {
    return fail('Hanya admin yang dapat membuat sesi publik.')
  }

  await db.insert(tournamentSessions).values({
    userId: user.id,
    scope: requestedPublic ? 'public' : 'private',
    name: parsedName.data,
  })

  revalidateTournamentPaths()
  return success
}

export async function deleteSessionAction(sessionId: number): Promise<ActionResult> {
  const user = await getCurrentUser()
  if (!user) return fail('Silakan masuk terlebih dahulu.')
  if (!(await findOwnedSession(sessionId, user))) return fail('Sesi tidak ditemukan.')

  await db.transaction(async (tx) => {
    const matches = await tx
      .select({ id: tournamentMatches.id })
      .from(tournamentMatches)
      .where(and(eq(tournamentMatches.sessionId, sessionId), eq(tournamentMatches.userId, user.id)))

    const matchIds = matches.map((match) => match.id)
    if (matchIds.length > 0) {
      await tx
        .delete(matchTeamResults)
        .where(and(eq(matchTeamResults.userId, user.id), inArray(matchTeamResults.matchId, matchIds)))
      await tx
        .delete(tournamentMatches)
        .where(and(eq(tournamentMatches.userId, user.id), inArray(tournamentMatches.id, matchIds)))
    }

    await tx
      .delete(tournamentSessions)
      .where(and(eq(tournamentSessions.id, sessionId), eq(tournamentSessions.userId, user.id)))
  })

  revalidateTournamentPaths(sessionId)
  return success
}

export async function parseScreenshotsAction(
  sessionId: number,
  formData: FormData,
): Promise<ActionResult<MatchRowInput[]>> {
  const user = await getCurrentUser()
  if (!user) return fail('Silakan masuk terlebih dahulu.')
  if (!(await findOwnedSession(sessionId, user))) return fail('Sesi tidak ditemukan.')

  const files = formData
    .getAll('screenshots')
    .filter((value): value is File => value instanceof File && value.size > 0)

  if (files.length < 1 || files.length > MAX_SCREENSHOTS) {
    return fail(`Unggah 1 sampai ${MAX_SCREENSHOTS} screenshot.`)
  }
  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return fail('Format screenshot harus JPG, PNG, atau WebP.')
    }
    if (file.size > MAX_SCREENSHOT_BYTES) return fail('Ukuran setiap screenshot maksimal 8 MB.')
  }

  try {
    const teams = await parseMatchScreenshots(
      await Promise.all(
        files.map(async (file) => ({
          data: new Uint8Array(await file.arrayBuffer()),
          mediaType: file.type,
        })),
      ),
    )

    const seenKeys = new Set<string>()
    const merged = teams
      .filter((team) => {
        const key = teamKeyOf(team.teamName)
        if (seenKeys.has(key)) return false
        seenKeys.add(key)
        return true
      })
      .sort((a, b) => a.placement - b.placement)

    return { ok: true, data: merged }
  } catch (error) {
    console.error('[parse-screenshot]', error)
    return fail('Screenshot gagal dibaca. Coba lagi atau isi tabel secara manual.')
  }
}

export async function saveMatchAction(input: SaveMatchInput): Promise<ActionResult> {
  const user = await getCurrentUser()
  if (!user) return fail('Silakan masuk terlebih dahulu.')

  const parsed = saveMatchSchema.safeParse(input)
  if (!parsed.success) return fail('Data match tidak valid.')

  const { sessionId, matchNumber, rows } = parsed.data
  const validationError = validateMatchRows(rows)
  if (validationError) return fail(validationError)
  if (!(await findOwnedSession(sessionId, user))) return fail('Sesi tidak ditemukan.')

  const scoredRows = rows.map(scoreRow)

  await db.transaction(async (tx) => {
    const existingMatches = await tx
      .select({ id: tournamentMatches.id })
      .from(tournamentMatches)
      .where(
        and(
          eq(tournamentMatches.sessionId, sessionId),
          eq(tournamentMatches.matchNumber, matchNumber),
          eq(tournamentMatches.userId, user.id),
        ),
      )

    const existingIds = existingMatches.map((match) => match.id)
    if (existingIds.length > 0) {
      await tx
        .delete(matchTeamResults)
        .where(and(eq(matchTeamResults.userId, user.id), inArray(matchTeamResults.matchId, existingIds)))
      await tx
        .delete(tournamentMatches)
        .where(and(eq(tournamentMatches.userId, user.id), inArray(tournamentMatches.id, existingIds)))
    }

    const [match] = await tx
      .insert(tournamentMatches)
      .values({ userId: user.id, sessionId, matchNumber })
      .returning({ id: tournamentMatches.id })

    await tx.insert(matchTeamResults).values(
      scoredRows.map((row) => ({
        userId: user.id,
        matchId: match.id,
        teamName: row.teamName,
        teamKey: row.teamKey,
        placement: row.placement,
        kills: row.kills,
        placementPoints: row.placementPoints,
        killPoints: row.killPoints,
        totalPoints: row.totalPoints,
      })),
    )
  })

  revalidateTournamentPaths(sessionId)
  return success
}

export async function deleteMatchAction(sessionId: number, matchNumber: number): Promise<ActionResult> {
  const user = await getCurrentUser()
  if (!user) return fail('Silakan masuk terlebih dahulu.')
  if (!(await findOwnedSession(sessionId, user))) return fail('Sesi tidak ditemukan.')

  await db.transaction(async (tx) => {
    const matches = await tx
      .select({ id: tournamentMatches.id })
      .from(tournamentMatches)
      .where(
        and(
          eq(tournamentMatches.sessionId, sessionId),
          eq(tournamentMatches.matchNumber, matchNumber),
          eq(tournamentMatches.userId, user.id),
        ),
      )

    const matchIds = matches.map((match) => match.id)
    if (matchIds.length > 0) {
      await tx
        .delete(matchTeamResults)
        .where(and(eq(matchTeamResults.userId, user.id), inArray(matchTeamResults.matchId, matchIds)))
      await tx
        .delete(tournamentMatches)
        .where(and(eq(tournamentMatches.userId, user.id), inArray(tournamentMatches.id, matchIds)))
    }
  })

  revalidateTournamentPaths(sessionId)
  return success
}
