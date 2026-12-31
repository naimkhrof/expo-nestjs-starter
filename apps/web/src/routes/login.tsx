import { createFileRoute, redirect } from '@tanstack/react-router'

import { LoginForm } from '@/features/access/components/login-form'
import { restoreSession } from '@/features/access/lib/sign-in'
import { pageTitle } from '@/lib/meta'

export const Route = createFileRoute('/login')({
  beforeLoad: async () => {
    // API injoignable : le formulaire reste accessible.
    if (await restoreSession().catch(() => null)) throw redirect({ to: '/' })
  },
  head: () => pageTitle('Connexion'),
  component: LoginForm,
})
