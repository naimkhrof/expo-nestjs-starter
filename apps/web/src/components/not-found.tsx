import { Link } from '@tanstack/react-router'
import { SearchXIcon } from 'lucide-react'

import { PageState } from '@/components/state-view'
import { buttonVariants } from '@/components/ui/button'

export function NotFound() {
  return (
    <PageState
      icon={SearchXIcon}
      title="Page introuvable"
      description="Cette page n’existe pas ou a été déplacée."
      action={
        <Link to="/" className={buttonVariants()}>
          Retour à l’accueil
        </Link>
      }
    />
  )
}
