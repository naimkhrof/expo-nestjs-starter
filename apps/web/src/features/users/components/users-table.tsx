import { keepPreviousData } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { UsersIcon } from 'lucide-react'

import { useUsersFindAll } from '@/api/users/users'
import { DataTable } from '@/components/data-table'
import { LoadError } from '@/components/load-error'
import { PageHeader } from '@/components/page-header'
import { TextPlaceholder } from '@/components/placeholder'
import { SectionState } from '@/components/state-view'
import { Button } from '@/components/ui/button'
import { PAGE_SIZE, usersParams } from '@/features/users/lib/search'

const route = getRouteApi('/_app/')

const LAYOUT = [
  { skeleton: <TextPlaceholder className="w-32" /> },
  { skeleton: <TextPlaceholder className="w-48" /> },
  { width: 'w-32', hideBelow: 'sm', skeleton: <TextPlaceholder className="w-16" /> },
] as const

const HEADERS = [
  { id: 'name', content: 'Nom' },
  { id: 'email', content: 'E-mail' },
  { id: 'role', content: 'Rôle' },
]

export function UsersTable() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const users = useUsersFindAll(usersParams(search), {
    query: { placeholderData: keepPreviousData },
  })
  const page = search.page ?? 1
  const goTo = (next: number) => void navigate({ search: { page: next === 1 ? undefined : next } })

  if (users.isError && !users.data) {
    return (
      <>
        <PageHeader title="Utilisateurs" />
        <LoadError what="Les utilisateurs" query={users} />
      </>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Utilisateurs" />
      {users.data?.data.length === 0 ? (
        <SectionState
          icon={UsersIcon}
          title="Aucun utilisateur"
          description="Cette page ne contient aucun utilisateur."
        />
      ) : (
        <DataTable
          label="Utilisateurs"
          layout={LAYOUT}
          headers={HEADERS}
          isLoading={!users.data}
          isBusy={users.isFetching}
          skeletonRows={PAGE_SIZE}
          rows={(users.data?.data ?? []).map((user) => ({
            id: String(user.id),
            cells: [
              {
                id: 'name',
                content: [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Sans nom',
              },
              { id: 'email', content: <span className="block truncate">{user.email}</span> },
              { id: 'role', content: user.role?.name },
            ],
          }))}
        />
      )}
      <nav aria-label="Pagination" className="flex items-center justify-end gap-3">
        <span className="text-sm text-muted-foreground">Page {page}</span>
        <Button variant="outline" disabled={page === 1} onClick={() => goTo(page - 1)}>
          Précédent
        </Button>
        <Button
          variant="outline"
          disabled={users.isPlaceholderData || !users.data?.hasNextPage}
          onClick={() => goTo(page + 1)}
        >
          Suivant
        </Button>
      </nav>
    </div>
  )
}
