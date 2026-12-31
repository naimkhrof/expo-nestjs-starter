import axios, {
  isAxiosError,
  type AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios'

import { SESSION_KEY, sessionStore } from '@/lib/session'

const baseURL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3001').replace(/\/+$/, '')

// Session en cookies HttpOnly ; sans cet en-tête, l'API les ignore (protection CSRF).
export const http = axios.create({
  baseURL,
  timeout: 10_000,
  withCredentials: true,
  headers: { 'X-Session-Mode': 'cookie' },
})

let refreshing: Promise<boolean> | null = null

async function renew(): Promise<boolean> {
  try {
    await http.post('/api/v1/auth/refresh', undefined, { isRefresh: true })
    return true
  } catch (error) {
    // Seul un refus de l'API ferme la session : une coupure de réseau la garde.
    const status = isAxiosError(error) ? error.response?.status : undefined
    if (status === 401 || status === 403) sessionStore.set(null)
    return false
  }
}

// Un jeton de renouvellement ne sert qu'une fois : un seul appel par page (la promesse
// partagée), et un onglet à la fois (le verrou).
function refresh() {
  refreshing ??= (navigator.locks ? navigator.locks.request(SESSION_KEY, renew) : renew()).finally(
    () => {
      refreshing = null
    },
  )
  return refreshing
}

http.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as InternalAxiosRequestConfig | undefined
  const isExpired = error.response?.status === 401 && sessionStore.isOpen()
  if (!config || !isExpired || config.isRefresh || config.isRetry) throw error
  if (!(await refresh())) throw error
  config.isRetry = true
  return http.request(config)
})

declare module 'axios' {
  interface AxiosRequestConfig {
    isRefresh?: boolean
    isRetry?: boolean
  }
}

// Appelé par le client généré (src/api).
export async function request<T>(config: AxiosRequestConfig, options?: AxiosRequestConfig) {
  const { data } = await http.request<T>({ ...config, ...options })
  return data
}
