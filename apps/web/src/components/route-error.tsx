import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { TriangleAlertIcon } from 'lucide-react'
import { useEffect } from 'react'

import { PageState } from '@/components/state-view'
import { Button } from '@/components/ui/button'

// A route whose loader or render failed. Retrying reloads the route, which re-runs its loader.
export function RouteError() {
  const router = useRouter()
  const queryErrorResetBoundary = useQueryErrorResetBoundary()

  useEffect(() => {
    queryErrorResetBoundary.reset()
  }, [queryErrorResetBoundary])

  return (
    <div role="alert">
      <PageState
        icon={TriangleAlertIcon}
        title="Une erreur est survenue"
        description="Cette page n’a pas pu être chargée. Vérifiez votre connexion et réessayez."
        action={<Button onClick={() => void router.invalidate()}>Réessayer</Button>}
      />
    </div>
  )
}
