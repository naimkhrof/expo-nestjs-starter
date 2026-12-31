import { Navigate, Outlet, createFileRoute, redirect } from '@tanstack/react-router'

import { AppShell } from '@/components/app-shell'
import { restoreSession, signOut } from '@/features/access/lib/sign-in'
import { useSession } from '@/hooks/use-session'

// Toute page placée dans src/routes/_app/ demande une session.
export const Route = createFileRoute('/_app')({
  beforeLoad: async () => {
    if (!(await restoreSession())) throw redirect({ to: '/login' })
  },
  component: AppLayout,
})

function AppLayout() {
  // Session fermée en cours de route : déconnexion, autre onglet ou renouvellement refusé.
  if (!useSession()) return <Navigate to="/login" />
  return (
    <AppShell signOut={signOut}>
      <Outlet />
    </AppShell>
  )
}
