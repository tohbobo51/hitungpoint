import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { generateText, Output } from 'ai'
import { z } from 'zod'
import { MAX_TEAMS_PER_MATCH, type MatchRowInput } from '@/lib/scoring'

// Memanggil Gemini API langsung dengan API key dari Google AI Studio.
const SCREENSHOT_MODEL = 'gemini-3.8-flash'

function screenshotModel() {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY belum diisi di environment server.')
  return createGoogleGenerativeAI({ apiKey })(SCREENSHOT_MODEL)
}

const matchResultSchema = z.object({
  teams: z.array(
    z.object({
      placement: z
        .number()
        .int()
        .min(1)
        .max(MAX_TEAMS_PER_MATCH)
        .describe('Rank of this team in this single match (the R column), 1 is best.'),
      teamName: z
        .string()
        .min(1)
        .describe('Team name exactly as written, for example "ONIC / RRQ".'),
      kills: z
        .number()
        .int()
        .min(0)
        .describe(
          'Total kills of the team in this match (the K column). If kills are shown per player, add up all players of that team.',
        ),
    }),
  ),
})

const READ_PROMPT = `Baca screenshot hasil satu match Free Fire ini.
Untuk setiap tim, ambil: rank tim di match ini (kolom R atau POS untuk match ini, BUKAN total akumulasi), nama tim persis seperti tertulis, dan total kill tim (kolom K).
Jika ada beberapa screenshot, gabungkan menjadi satu daftar tim tanpa baris ganda.
Jangan menghitung poin. Abaikan judul, logo, dan kolom lain.
Kembalikan hanya data yang benar-benar terlihat.`

export async function parseMatchScreenshots(
  images: { data: Uint8Array; mediaType: string }[],
): Promise<MatchRowInput[]> {
  const { output } = await generateText({
    model: screenshotModel(),
    output: Output.object({ schema: matchResultSchema }),
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: READ_PROMPT },
          ...images.map((image) => ({
            type: 'file' as const,
            data: image.data,
            mediaType: image.mediaType,
          })),
        ],
      },
    ],
  })

  return output.teams.map((team) => ({
    placement: team.placement,
    teamName: team.teamName.trim(),
    kills: team.kills,
  }))
}
