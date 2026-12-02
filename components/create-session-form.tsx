'use client'

import { useActionState, useEffect, useId, useRef } from 'react'
import { createSessionAction } from '@/app/actions/tournament'

type Props = { scope: 'public' | 'private' }

export function CreateSessionForm({ scope }: Props) {
  const formRef = useRef<HTMLFormElement>(null)
  const idPrefix = useId()
  const [state, formAction, isPending] = useActionState(createSessionAction, null)

  useEffect(() => {
    if (state?.ok) formRef.current?.reset()
  }, [state])

  return (
    <form
      ref={formRef}
      action={formAction}
      className="rounded-xl border border-foreground/10 bg-surface p-5"
    >
      <input type="hidden" name="scope" value={scope} />
      <label htmlFor={`${idPrefix}-name`} className="block text-sm font-semibold">
        Nama sesi
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          id={`${idPrefix}-name`}
          name="name"
          type="text"
          required
          minLength={2}
          maxLength={60}
          placeholder="Contoh: 18.00 C1"
          className="w-full rounded-md border border-foreground/15 bg-background px-3 py-2.5 text-foreground placeholder:text-muted focus-visible:outline-2 focus-visible:outline-primary"
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-primary px-5 py-2.5 font-semibold whitespace-nowrap text-background hover:opacity-90 disabled:opacity-50"
        >
          {isPending ? 'Menyimpan...' : 'Buat sesi'}
        </button>
      </div>
      {state && !state.ok ? (
        <p role="alert" className="mt-3 text-sm text-primary">
          {state.error}
        </p>
      ) : null}
    </form>
  )
}
