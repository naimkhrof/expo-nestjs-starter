import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'

import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { signIn, signInMessage } from '@/features/access/lib/sign-in'
import { APP_NAME } from '@/lib/app'

export function LoginForm() {
  const navigate = useNavigate()
  const login = useMutation({ mutationFn: signIn, onSuccess: () => navigate({ to: '/' }) })

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-sm flex-col justify-center gap-6 px-4">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{APP_NAME}</p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">Connexion</h1>
        <p className="text-sm text-muted-foreground">Réservé aux comptes administrateurs.</p>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const form = new FormData(event.currentTarget)
          login.mutate({
            email: String(form.get('email')).trim(),
            password: String(form.get('password')),
          })
        }}
      >
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="email">E-mail</FieldLabel>
            <Input id="email" name="email" type="email" autoComplete="username" required />
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </Field>
          {login.isError ? <FieldError>{signInMessage(login.error)}</FieldError> : null}
          <Button type="submit" disabled={login.isPending}>
            {login.isPending ? 'Connexion…' : 'Se connecter'}
          </Button>
        </FieldGroup>
      </form>
    </main>
  )
}
