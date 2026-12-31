import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createMemoryHistory } from '@tanstack/react-router'
import { render } from '@testing-library/react'
import { AxiosError, type InternalAxiosRequestConfig } from 'axios'

import { ThemeProvider } from '@/components/theme-provider'
import { http } from '@/integrations/http'
import { createAppRouter } from '@/integrations/router'
import type { Session } from '@/lib/session'

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
}

// Affiche la vraie route, comme index.tsx.
export async function renderRoute(path: string) {
  const queryClient = createTestQueryClient()
  const router = createAppRouter({
    queryClient,
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  await router.load()
  const view = render(
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ThemeProvider>,
  )
  return { ...view, router, queryClient }
}

type Reply = { status?: number; data?: unknown }

// Répond à la place de l'API : mockApi({ 'GET /api/v1/users': () => ({ data }) }).
export function mockApi(routes: Record<string, (config: InternalAxiosRequestConfig) => Reply>) {
  http.defaults.adapter = async (config) => {
    const key = `${config.method?.toUpperCase()} ${config.url}`
    const handler = routes[key]
    if (!handler) throw new Error(`Appel non prévu par le test : ${key}`)
    const { status = 200, data } = handler(config)
    const response = { status, data, config, statusText: '', headers: {} }
    if (status >= 400) throw new AxiosError(`HTTP ${status}`, undefined, config, null, response)
    return response
  }
}

export const adminSession = {
  user: { id: 1, email: 'admin@example.com', role: { id: 1, name: 'Admin' } },
} as Session
