import * as z from 'zod/mini'

export const PAGE_SIZE = 10

// Une valeur invalide dans l'adresse revient à la première page.
export const usersSearchSchema = z.object({
  page: z.catch(z.optional(z.int().check(z.minimum(1))), undefined),
})

export const usersParams = ({ page = 1 }: z.infer<typeof usersSearchSchema>) => ({
  page,
  limit: PAGE_SIZE,
})
