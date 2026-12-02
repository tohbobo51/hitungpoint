'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { authClient } from '@/lib/auth-client'

export function SignOutButton() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleSignOut() {
    startTransition(async () => {
      await authClient.signOut()
      router.push('/')
      router.refresh()
    })
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isPending}
      className="font-semibold text-muted hover:text-primary disabled:opacity-50"
    >
      Keluar
    </button>
  )
}
