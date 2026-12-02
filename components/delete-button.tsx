'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import type { ActionResult } from '@/lib/action-result'

type Props = {
  label: string
  confirmMessage: string
  onDelete: () => Promise<ActionResult>
}

export function DeleteButton({ label, confirmMessage, onDelete }: Props) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleClick() {
    if (!window.confirm(confirmMessage)) return

    setError(null)
    startTransition(async () => {
      const result = await onDelete()
      if (!result.ok) {
        setError(result.error)
        return
      }
      router.refresh()
    })
  }

  return (
    <span className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="text-sm font-semibold text-muted underline-offset-4 hover:text-primary hover:underline disabled:opacity-50"
      >
        {isPending ? 'Menghapus...' : label}
      </button>
      {error ? (
        <span role="alert" className="text-sm text-primary">
          {error}
        </span>
      ) : null}
    </span>
  )
}
