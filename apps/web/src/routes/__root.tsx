import type { QueryClient } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { HeadContent, Outlet, createRootRouteWithContext } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'

import { NotFound } from '@/components/not-found'
import { RouteError } from '@/components/route-error'
import { APP_NAME } from '@/lib/app'

export type RouterContext = {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({ meta: [{ title: APP_NAME }] }),
  component: RootLayout,
  notFoundComponent: NotFound,
  errorComponent: RouteError,
})

// Ces outils n'affichent rien hors développement.
function RootLayout() {
  return (
    <>
      <HeadContent />
      <Outlet />
      <div className="max-md:hidden">
        <TanStackRouterDevtools position="bottom-left" />
        <ReactQueryDevtools buttonPosition="bottom-right" />
      </div>
    </>
  )
}
