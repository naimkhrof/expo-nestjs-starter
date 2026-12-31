import type { User } from '@/api/model'
import { APP_SLUG } from '@/lib/app'

// Les jetons sont dans des cookies HttpOnly, hors de portée du JavaScript. Ici : qui est
// connecté, en mémoire, et une simple marque « session ouverte » partagée entre les onglets.
export type Session = { user: User }

export const SESSION_KEY = `${APP_SLUG}-web-session`
const OPEN = 'open'
const ADMIN_ROLE_ID = 1

export const isAdmin = (session: Session | null) =>
  Number(session?.user?.role?.id) === ADMIN_ROLE_ID

// Le stockage peut être bloqué : la session vit alors le temps de la page.
function isMarked() {
  try {
    return localStorage.getItem(SESSION_KEY) === OPEN
  } catch {
    return false
  }
}

function mark(isOpen: boolean) {
  try {
    if (isOpen) localStorage.setItem(SESSION_KEY, OPEN)
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    // La session reste en mémoire.
  }
}

let current: Session | null = null
const listeners = new Set<() => void>()

function publish(session: Session | null) {
  current = session
  for (const listener of listeners) listener()
}

// Un autre onglet a fermé la session (clé nulle : stockage vidé).
window.addEventListener('storage', (event) => {
  if ((event.key === SESSION_KEY || event.key === null) && !isMarked()) publish(null)
})

export const sessionStore = {
  get: () => current,
  isOpen: () => current !== null || isMarked(),
  set(session: Session | null) {
    mark(session !== null)
    publish(session)
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}
