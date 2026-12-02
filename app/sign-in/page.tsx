import Link from 'next/link'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { getCurrentUser } from '@/lib/session'

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SignInContent />
    </Suspense>
  )
}

async function SignInContent() {
  if (await getCurrentUser()) redirect('/')

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-16">
      <h1 className="font-display text-4xl font-bold uppercase">Masuk</h1>
      <AuthForm mode="sign-in" />
      <p className="text-sm text-muted">
        Belum punya akun?{' '}
        <Link href="/sign-up" className="font-semibold text-primary hover:underline">
          Daftar
        </Link>
      </p>
    </main>
  )
}
