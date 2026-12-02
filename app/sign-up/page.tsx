import Link from 'next/link'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { getCurrentUser } from '@/lib/session'

export default function SignUpPage() {
  return (
    <Suspense fallback={null}>
      <SignUpContent />
    </Suspense>
  )
}

async function SignUpContent() {
  if (await getCurrentUser()) redirect('/')

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-16">
      <h1 className="font-display text-4xl font-bold uppercase">Daftar</h1>
      <AuthForm mode="sign-up" />
      <p className="text-sm text-muted">
        Sudah punya akun?{' '}
        <Link href="/sign-in" className="font-semibold text-primary hover:underline">
          Masuk
        </Link>
      </p>
    </main>
  )
}
