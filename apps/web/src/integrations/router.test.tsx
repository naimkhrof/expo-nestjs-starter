import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { SESSION_KEY, sessionStore } from '@/lib/session'
import { adminSession, mockApi, renderRoute } from '@/lib/test-utils'

const page = (firstName: string, hasNextPage: boolean) => ({
  data: { data: [{ ...adminSession.user, firstName }], hasNextPage },
})

async function submitLogin() {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText('E-mail'), 'admin@example.com')
  await user.type(screen.getByLabelText('Mot de passe'), 'secret')
  await user.click(screen.getByRole('button', { name: 'Se connecter' }))
}

describe('accès', () => {
  it('envoie à la connexion sans session, puis ouvre la liste', async () => {
    mockApi({
      'POST /api/v1/auth/email/login': () => ({ data: adminSession }),
      'GET /api/v1/users': () => page('Ada', false),
    })
    const { router } = await renderRoute('/')
    expect(router.state.location.pathname).toBe('/login')

    await submitLogin()

    expect(await screen.findByRole('cell', { name: 'Ada' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
  })

  it('refuse un compte non administrateur', async () => {
    const user = { ...adminSession.user, role: { id: 2, name: 'User' } }
    let logouts = 0
    mockApi({
      'POST /api/v1/auth/email/login': () => ({ data: { user } }),
      'POST /api/v1/auth/logout': () => {
        logouts += 1
        return {}
      },
    })
    await renderRoute('/login')

    await submitLogin()

    expect(await screen.findByRole('alert')).toHaveTextContent('pas administrateur')
    expect(sessionStore.get()).toBeNull()
    expect(logouts).toBe(1)
  })

  it('retrouve la session au rechargement, sans jeton dans le stockage', async () => {
    localStorage.setItem(SESSION_KEY, 'open')
    mockApi({
      'GET /api/v1/auth/me': () => ({ data: adminSession.user }),
      'GET /api/v1/users': () => page('Ada', false),
    })
    const { router } = await renderRoute('/')

    expect(await screen.findByRole('cell', { name: 'Ada' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
    expect(Object.values(localStorage)).toEqual(['open'])
  })

  it.each([
    [401, '/login', false],
    [503, '/', true],
  ])('au rechargement, un renouvellement en %i mène à %s', async (status, path, isOpen) => {
    localStorage.setItem(SESSION_KEY, 'open')
    mockApi({
      'GET /api/v1/auth/me': () => ({ status: 401 }),
      'POST /api/v1/auth/refresh': () => ({ status }),
    })
    const { router } = await renderRoute('/')

    expect(router.state.location.pathname).toBe(path)
    expect(sessionStore.isOpen()).toBe(isOpen)
  })

  it('se déconnecte depuis le menu, même si l’API ne répond pas', async () => {
    sessionStore.set(adminSession)
    mockApi({
      'GET /api/v1/users': () => page('Ada', false),
      'POST /api/v1/auth/logout': () => ({ status: 503 }),
    })
    const { router } = await renderRoute('/')
    await userEvent.click(await screen.findByRole('button', { name: 'Compte' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Se déconnecter' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(sessionStore.isOpen()).toBe(false)
  })

  it('revient à la connexion quand la session se ferme', async () => {
    sessionStore.set(adminSession)
    mockApi({ 'GET /api/v1/users': () => page('Ada', false) })
    const { router } = await renderRoute('/')
    await screen.findByRole('cell', { name: 'Ada' })

    act(() => sessionStore.set(null))

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
  })
})

describe('utilisateurs', () => {
  it('garde la page dans l’adresse', async () => {
    sessionStore.set(adminSession)
    mockApi({
      'GET /api/v1/users': ({ params }) =>
        params.page === 2 ? page('Grace', false) : page('Ada', true),
    })
    const { router } = await renderRoute('/')
    await screen.findByRole('cell', { name: 'Ada' })

    await userEvent.click(screen.getByRole('button', { name: 'Suivant' }))

    expect(await screen.findByRole('cell', { name: 'Grace' })).toBeInTheDocument()
    expect(router.state.location.search).toEqual({ page: 2 })
    expect(screen.getByRole('button', { name: 'Suivant' })).toBeDisabled()
  })

  it('propose de réessayer après un échec', async () => {
    sessionStore.set(adminSession)
    mockApi({ 'GET /api/v1/users': () => ({ status: 500 }) })
    await renderRoute('/')

    expect(await screen.findByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
  })
})
