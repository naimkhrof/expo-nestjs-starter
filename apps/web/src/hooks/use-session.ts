import { useSyncExternalStore } from 'react'

import { sessionStore } from '@/lib/session'

export const useSession = () => useSyncExternalStore(sessionStore.subscribe, sessionStore.get)
