import { useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { LogOutIcon, MoonIcon, SunIcon, UserIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useTheme } from '@/hooks/use-theme'
import { APP_NAME } from '@/lib/app'
import { NAV_ITEMS } from '@/lib/navigation'

type SignOut = () => Promise<void>

export function AppShell({ children, signOut }: { children: React.ReactNode; signOut: SignOut }) {
  return (
    <div className="flex min-h-svh flex-col text-pretty">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Aller au contenu
      </a>
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-8">
          <span className="font-heading text-base font-semibold">{APP_NAME}</span>
          <nav aria-label="Principale">
            <ul className="flex gap-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="flex h-8 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-secondary aria-[current=page]:text-foreground"
                  >
                    <item.icon aria-hidden="true" className="size-4" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto">
            <AccountMenu signOut={signOut} />
          </div>
        </div>
      </header>
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6 outline-none sm:px-8 sm:py-8"
      >
        {children}
      </main>
    </div>
  )
}

function AccountMenu({ signOut }: { signOut: SignOut }) {
  const queryClient = useQueryClient()
  const { resolvedTheme, toggleTheme } = useTheme()
  const ThemeIcon = resolvedTheme === 'dark' ? SunIcon : MoonIcon

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="icon" aria-label="Compte">
            <UserIcon aria-hidden="true" />
          </Button>
        }
      />
      <DropdownMenuContent align="end" size="sm">
        <DropdownMenuItem closeOnClick={false} onClick={toggleTheme}>
          <ThemeIcon aria-hidden="true" />
          {resolvedTheme === 'dark' ? 'Mode clair' : 'Mode sombre'}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={async () => {
            await signOut()
            // Rien de ce compte ne doit rester pour le suivant.
            queryClient.clear()
          }}
        >
          <LogOutIcon aria-hidden="true" />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
