import { beforeEach, describe, expect, it } from 'vitest'

import { request } from '@/integrations/http'
import { sessionStore } from '@/lib/session'
import { adminSession, mockApi } from '@/lib/test-utils'

const users = { url: '/api/v1/users', method: 'GET' }

describe('http', () => {
  beforeEach(() => sessionStore.set(adminSession))

  it('renouvelle une seule fois pour des refus simultanés, puis rejoue', async () => {
    let refreshes = 0
    mockApi({
      'GET /api/v1/users': (config) => (config.isRetry ? { data: 'ok' } : { status: 401 }),
      'POST /api/v1/auth/refresh': (config) => {
        refreshes += 1
        expect(config.withCredentials).toBe(true)
        expect(config.headers['X-Session-Mode']).toBe('cookie')
        return {}
      },
    })

    await expect(Promise.all([request(users), request(users)])).resolves.toEqual(['ok', 'ok'])
    expect(refreshes).toBe(1)
    expect(sessionStore.get()).toEqual(adminSession)
  })

  it.each([
    [401, false],
    [503, true],
  ])('après un renouvellement en %i, session gardée : %s', async (status, isKept) => {
    mockApi({
      'GET /api/v1/users': () => ({ status: 401 }),
      'POST /api/v1/auth/refresh': () => ({ status }),
    })

    await expect(request(users)).rejects.toThrow('HTTP 401')
    expect(sessionStore.get() !== null).toBe(isKept)
  })
})
