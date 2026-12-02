import Link from 'next/link'
import { SignOutButton } from '@/components/sign-out-button'
import { getCurrentUser } from '@/lib/session'

export async function SiteHeader() {
  const user = await getCurrentUser()

  return (
    <header className="sticky top-0 z-20 border-b border-foreground/10 bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="font-display text-lg font-bold tracking-wide text-primary uppercase">
          Hitung Poin
        </Link>
        <nav aria-label="Navigasi utama" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <Link href="/" className="text-muted hover:text-foreground">
            Beranda
          </Link>
          {user ? (
            <Link href="/hitung" className="text-muted hover:text-foreground">
              Hitung Saya
            </Link>
          ) : null}
          {user?.role === 'admin' ? (
            <Link href="/admin" className="text-muted hover:text-foreground">
              Admin
            </Link>
          ) : null}
          {user ? (
            <>
              <span className="text-muted">{user.name}</span>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link href="/sign-in" className="text-muted hover:text-foreground">
                Masuk
              </Link>
              <Link
                href="/sign-up"
                className="rounded-md bg-primary px-3 py-1.5 font-semibold text-background hover:opacity-90"
              >
                Daftar
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
