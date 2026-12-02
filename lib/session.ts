import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'

export type UserRole = 'admin' | 'user'

export type CurrentUser = {
  id: string
  name: string
  email: string
  role: UserRole
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const result = await auth.api.getSession({ headers: await headers() })
  if (!result) return null

  return {
    id: result.user.id,
    name: result.user.name,
    email: result.user.email,
    role: result.user.role === 'admin' ? 'admin' : 'user',
  }
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser()
  if (!user) redirect('/sign-in')
  return user
}
