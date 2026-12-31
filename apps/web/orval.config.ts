import { defineConfig } from 'orval'

// Client de l'API, généré depuis Swagger : `pnpm api:generate`, API lancée.
export default defineConfig({
  api: {
    input: `${process.env.VITE_API_URL ?? 'http://localhost:3001'}/docs-json`,
    output: {
      target: 'src/api',
      schemas: 'src/api/model',
      mode: 'tags-split',
      client: 'react-query',
      httpClient: 'axios',
      clean: true,
      override: {
        mutator: { path: 'src/integrations/http.ts', name: 'request' },
        query: { version: 5, signal: true },
        // UsersController_findAll_v1 devient usersFindAll, donc useUsersFindAll.
        operationName: ({ operationId = '' }) => {
          const [controller = '', method = ''] = operationId.split('_')
          const name = controller.replace(/Controller$/, '')
          return (
            name.charAt(0).toLowerCase() +
            name.slice(1) +
            method.charAt(0).toUpperCase() +
            method.slice(1)
          )
        },
      },
    },
  },
})
