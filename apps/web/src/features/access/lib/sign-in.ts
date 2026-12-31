import { isAxiosError } from 'axios'

import { authLogin, authLogout, authMe } from '@/api/auth/auth'
import type { AuthEmailLoginDto } from '@/api/model'
import { isAdmin, sessionStore, type Session } from '@/lib/session'

class NotAdminError extends Error {}

export async function signIn(credentials: AuthEmailLoginDto) {
  const { user } = await authLogin(credentials)
  if (!isAdmin({ user })) {
    await authLogout().catch(() => {})
    throw new NotAdminError()
  }
  sessionStore.set({ user })
}

// Au chargement de la page : les cookies sont là, reste à savoir à qui ils sont.
export async function restoreSession(): Promise<Session | null> {
  if (sessionStore.get() || !sessionStore.isOpen()) return sessionStore.get()
  try {
    const session = { user: await authMe() }
    sessionStore.set(isAdmin(session) ? session : null)
  } catch (error) {
    // Refus de l'API : http.ts a fermé la session. Autre échec : la page propose de réessayer.
    if (sessionStore.isOpen()) throw error
  }
  return sessionStore.get()
}

export async function signOut() {
  // La session locale se ferme même si l'API ne répond pas.
  await authLogout().catch(() => {})
  sessionStore.set(null)
}

export function signInMessage(error: unknown) {
  if (error instanceof NotAdminError) return 'Ce compte n’est pas administrateur.'
  if (!isAxiosError(error) || !error.response) return 'API injoignable : vérifiez qu’elle tourne.'
  if (error.response.status === 429) return 'Trop de tentatives : réessayez dans une minute.'
  if (error.response.status >= 500) return 'Le service a rencontré une erreur. Réessayez.'
  return 'E-mail ou mot de passe incorrect.'
}
