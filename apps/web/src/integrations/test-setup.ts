import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

import { sessionStore } from '@/lib/session'

configure({ asyncUtilTimeout: 5000 })

function noop() {}

// jsdom lacks these browser APIs, which the router, the theme and the command menu use.
vi.stubGlobal('scrollTo', noop)
Element.prototype.scrollIntoView = noop
Element.prototype.getAnimations ??= () => []
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
)
vi.stubGlobal('matchMedia', (query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: noop,
  removeEventListener: noop,
  addListener: noop,
  removeListener: noop,
  dispatchEvent: () => false,
}))

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  sessionStore.set(null)
  localStorage.clear()
})
