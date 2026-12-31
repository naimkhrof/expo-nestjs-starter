import { createFileRoute } from '@tanstack/react-router'

import { getUsersFindAllQueryOptions } from '@/api/users/users'
import { UsersTable } from '@/features/users/components/users-table'
import { usersParams, usersSearchSchema } from '@/features/users/lib/search'
import { pageTitle } from '@/lib/meta'

export const Route = createFileRoute('/_app/')({
  validateSearch: usersSearchSchema,
  loaderDeps: ({ search }) => search,
  // Sans await : la page s'affiche tout de suite, le tableau montre son chargement.
  loader: ({ context: { queryClient }, deps }) => {
    void queryClient.prefetchQuery(getUsersFindAllQueryOptions(usersParams(deps)))
  },
  head: () => pageTitle('Utilisateurs'),
  component: UsersTable,
})
