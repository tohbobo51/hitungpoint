'use client'

import { useRouter } from 'next/navigation'
import { useId, useState, useTransition, type FormEvent } from 'react'
import { parseScreenshotsAction, saveMatchAction } from '@/app/actions/tournament'
import { compressScreenshot } from '@/lib/compress-image'
import {
  MAX_MATCH_NUMBER,
  MAX_TEAMS_PER_MATCH,
  placementPointsFor,
  validateMatchRows,
  type MatchRowInput,
} from '@/lib/scoring'

const MAX_SCREENSHOTS = 2

type EditableRow = { placement: string; teamName: string; kills: string }

type Props = { sessionId: number; suggestedMatchNumber: number }

const inputClass =
  'w-full rounded-md border border-foreground/15 bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-primary'

function createManualRows(): EditableRow[] {
  return Array.from({ length: MAX_TEAMS_PER_MATCH }, (_, index) => ({
    placement: String(index + 1),
    teamName: '',
    kills: '',
  }))
}

function toMatchRows(rows: EditableRow[]): MatchRowInput[] {
  return rows
    .filter((row) => row.teamName.trim() !== '')
    .map((row) => ({
      placement: Number(row.placement),
      teamName: row.teamName.trim(),
      kills: Number(row.kills || 0),
    }))
}

function previewTotal(row: EditableRow): number | string {
  const placement = Number(row.placement)
  const kills = Number(row.kills || 0)
  if (!Number.isInteger(placement) || placement < 1 || !Number.isInteger(kills) || kills < 0) {
    return '-'
  }
  return placementPointsFor(placement) + kills
}

export function MatchEditor({ sessionId, suggestedMatchNumber }: Props) {
  const router = useRouter()
  const idPrefix = useId()
  const [matchNumber, setMatchNumber] = useState(suggestedMatchNumber)
  const [rows, setRows] = useState<EditableRow[]>(createManualRows)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function updateRow(index: number, field: keyof EditableRow, value: string) {
    setRows((current) =>
      current.map((row, rowIndex) => (rowIndex === index ? { ...row, [field]: value } : row)),
    )
  }

  function addRow() {
    setRows((current) => [...current, { placement: String(current.length + 1), teamName: '', kills: '' }])
  }

  function removeRow(index: number) {
    setRows((current) => current.filter((_, rowIndex) => rowIndex !== index))
  }

  function handleParse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const selectedFiles = new FormData(event.currentTarget)
      .getAll('screenshots')
      .filter((value): value is File => value instanceof File && value.size > 0)

    if (selectedFiles.length < 1 || selectedFiles.length > MAX_SCREENSHOTS) {
      setError(`Pilih 1 sampai ${MAX_SCREENSHOTS} screenshot.`)
      return
    }

    setError(null)
    setMessage(null)
    startTransition(async () => {
      try {
        const uploadData = new FormData()
        for (const file of await Promise.all(selectedFiles.map(compressScreenshot))) {
          uploadData.append('screenshots', file)
        }

        const result = await parseScreenshotsAction(sessionId, uploadData)
        if (!result.ok) {
          setError(result.error)
          return
        }
        setRows(
          result.data.map((row) => ({
            placement: String(row.placement),
            teamName: row.teamName,
            kills: String(row.kills),
          })),
        )
        setMessage('Hasil bacaan AI sudah masuk ke tabel. Periksa dan perbaiki sebelum menyimpan.')
      } catch (uploadError) {
        console.error('[screenshot-upload]', uploadError)
        setError('Screenshot gagal diproses. Coba lagi atau isi tabel secara manual.')
      }
    })
  }

  function handleSave() {
    const matchRows = toMatchRows(rows)
    const validationError = validateMatchRows(matchRows)
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    setMessage(null)
    startTransition(async () => {
      const result = await saveMatchAction({ sessionId, matchNumber, rows: matchRows })
      if (!result.ok) {
        setError(result.error)
        return
      }
      setMessage(`Match ${matchNumber} tersimpan.`)
      setRows(createManualRows())
      setMatchNumber((current) => Math.min(current + 1, MAX_MATCH_NUMBER))
      router.refresh()
    })
  }

  return (
    <section
      aria-labelledby={`${idPrefix}-heading`}
      className="mt-10 rounded-xl border border-foreground/10 bg-surface p-5 md:p-6"
    >
      <h2 id={`${idPrefix}-heading`} className="font-display text-2xl font-bold uppercase">
        Input Hasil Match
      </h2>

      <form onSubmit={handleParse} className="mt-5 flex flex-col gap-4 md:flex-row md:items-end">
        <div className="flex-1">
          <label htmlFor={`${idPrefix}-screenshots`} className="block text-sm font-semibold">
            Screenshot hasil match (1 sampai 2 gambar)
          </label>
          <input
            id={`${idPrefix}-screenshots`}
            name="screenshots"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="mt-2 block w-full text-sm text-muted file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-4 file:py-2 file:font-semibold file:text-background"
          />
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md border border-primary px-5 py-2.5 font-semibold text-primary transition hover:bg-primary hover:text-background disabled:opacity-50"
        >
          {isPending ? 'Membaca...' : 'Baca screenshot dengan AI'}
        </button>
      </form>

      <div className="mt-6 flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor={`${idPrefix}-match`} className="block text-sm font-semibold">
            Nomor match
          </label>
          <input
            id={`${idPrefix}-match`}
            type="number"
            min={1}
            max={MAX_MATCH_NUMBER}
            value={matchNumber}
            onChange={(event) =>
              setMatchNumber(Math.min(MAX_MATCH_NUMBER, Math.max(1, Number(event.target.value) || 1)))
            }
            className={`mt-2 w-24 ${inputClass}`}
          />
        </div>
        <p className="pb-2.5 text-sm text-muted">Jika nomor match sudah ada, datanya akan diganti.</p>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[600px] text-sm">
          <caption className="sr-only">Hasil tim untuk match {matchNumber}</caption>
          <thead>
            <tr className="text-left text-muted">
              <th scope="col" className="px-2 py-2 font-medium">Rank</th>
              <th scope="col" className="px-2 py-2 font-medium">Nama tim</th>
              <th scope="col" className="px-2 py-2 font-medium">Kill</th>
              <th scope="col" className="px-2 py-2 text-center font-medium">Total poin</th>
              <th scope="col" className="px-2 py-2">
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index} className="border-t border-foreground/10">
                <td className="px-2 py-2">
                  <label htmlFor={`${idPrefix}-rank-${index}`} className="sr-only">
                    Rank tim baris {index + 1}
                  </label>
                  <input
                    id={`${idPrefix}-rank-${index}`}
                    type="number"
                    min={1}
                    max={MAX_TEAMS_PER_MATCH}
                    value={row.placement}
                    onChange={(event) => updateRow(index, 'placement', event.target.value)}
                    className={`w-20 ${inputClass}`}
                  />
                </td>
                <td className="px-2 py-2">
                  <label htmlFor={`${idPrefix}-team-${index}`} className="sr-only">
                    Nama tim baris {index + 1}
                  </label>
                  <input
                    id={`${idPrefix}-team-${index}`}
                    type="text"
                    maxLength={60}
                    value={row.teamName}
                    onChange={(event) => updateRow(index, 'teamName', event.target.value)}
                    className={inputClass}
                  />
                </td>
                <td className="px-2 py-2">
                  <label htmlFor={`${idPrefix}-kills-${index}`} className="sr-only">
                    Kill tim baris {index + 1}
                  </label>
                  <input
                    id={`${idPrefix}-kills-${index}`}
                    type="number"
                    min={0}
                    value={row.kills}
                    onChange={(event) => updateRow(index, 'kills', event.target.value)}
                    className={`w-24 ${inputClass}`}
                  />
                </td>
                <td className="px-2 py-2 text-center font-semibold text-primary tabular-nums">
                  {previewTotal(row)}
                </td>
                <td className="px-2 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => removeRow(index)}
                    className="text-sm text-muted underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={addRow}
          disabled={rows.length >= MAX_TEAMS_PER_MATCH}
          className="rounded-md border border-foreground/15 px-4 py-2 font-semibold hover:border-primary disabled:opacity-50"
        >
          Tambah tim
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={isPending}
          className="rounded-md bg-primary px-5 py-2 font-semibold text-background hover:opacity-90 disabled:opacity-50"
        >
          {isPending ? 'Menyimpan...' : 'Simpan match'}
        </button>
      </div>

      {message ? (
        <p role="status" className="mt-4 text-sm text-foreground">
          {message}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-4 text-sm text-primary">
          {error}
        </p>
      ) : null}
    </section>
  )
}
