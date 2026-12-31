import { APP_NAME } from '@/lib/app'

// Titre de l'onglet : « Page - Nom de l'app ».
export const pageTitle = (title: string) => ({ meta: [{ title: `${title} - ${APP_NAME}` }] })
