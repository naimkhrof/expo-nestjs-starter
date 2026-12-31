import { CircleAlertIcon } from 'lucide-react'

import { SectionState } from '@/components/state-view'
import { Button } from '@/components/ui/button'

// A section whose query failed, with a retry. `what` reads as "Les utilisateurs".
export function LoadError({
  what,
  query,
}: {
  what: string
  query: { isFetching: boolean; refetch: () => Promise<unknown> }
}) {
  return (
    <SectionState
      icon={CircleAlertIcon}
      title="Une erreur est survenue"
      description={`${what} n’ont pas pu être chargés. Vérifiez votre connexion et réessayez.`}
      action={
        <Button disabled={query.isFetching} onClick={() => void query.refetch()}>
          {query.isFetching ? 'Nouvel essai…' : 'Réessayer'}
        </Button>
      }
    />
  )
}
