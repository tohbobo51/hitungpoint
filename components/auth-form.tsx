'use client'

import { useRouter } from 'next/navigation'
import { useId, useState, useTransition, type FormEvent } from 'react'
import { authClient } from '@/lib/auth-client'

type Props = { mode: 'sign-in' | 'sign-up' }

const inputClass =
  'mt-2 w-full rounded-md border border-foreground/15 bg-surface px-3 py-2.5 text-foreground placeholder:text-muted focus-visible:outline-2 focus-visible:outline-primary'

export function AuthForm({ mode }: Props) {
  const router = useRouter()
  const idPrefix = useId()
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const isSignUp = mode === 'sign-up'

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '').trim()
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')

    setError(null)
    startTransition(async () => {
      const result = isSignUp
        ? await authClient.signUp.email({ name, email, password })
        : await authClient.signIn.email({ email, password })

      if (result.error) {
        setError(
          isSignUp
            ? 'Pendaftaran belum berhasil. Periksa data Anda atau gunakan email lain.'
            : 'Email atau password tidak sesuai.',
        )
        return
      }

      router.push('/')
      router.refresh()
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 rounded-xl border border-foreground/10 bg-surface p-6">
      {isSignUp ? (
        <div>
          <label htmlFor={`${idPrefix}-name`} className="block text-sm font-semibold">
            Nama
          </label>
          <input
            id={`${idPrefix}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={60}
            className={inputClass}
          />
        </div>
      ) : null}
      <div>
        <label htmlFor={`${idPrefix}-email`} className="block text-sm font-semibold">
          Email
        </label>
        <input
          id={`${idPrefix}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor={`${idPrefix}-password`} className="block text-sm font-semibold">
          Password
        </label>
        <input
          id={`${idPrefix}-password`}
          name="password"
          type="password"
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          required
          minLength={8}
          className={inputClass}
        />
        {isSignUp ? <p className="mt-2 text-xs text-muted">Minimal 8 karakter.</p> : null}
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="rounded-md bg-primary px-4 py-2.5 font-semibold text-background hover:opacity-90 disabled:opacity-50"
      >
        {isPending ? 'Memproses...' : isSignUp ? 'Daftar' : 'Masuk'}
      </button>
      {error ? (
        <p role="alert" className="text-sm text-primary">
          {error}
        </p>
      ) : null}
    </form>
  )
}
