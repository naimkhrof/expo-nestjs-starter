import { expect, it } from 'vitest'

const files = import.meta.glob<string>('./**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
})

it('aucune fonction n’importe une autre fonction', () => {
  const crossed = Object.entries(files).flatMap(([file, source]) => {
    const own = file.split('/')[1]
    return [...source.matchAll(/from '@\/features\/([^/']+)/g)]
      .filter(([, target]) => target !== own)
      .map(([, target]) => `${file} -> ${target}`)
  })
  expect(crossed).toEqual([])
})

const shared = import.meta.glob<string>('../{components,hooks,lib}/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
})

it('le code commun n’importe aucune fonction', () => {
  const crossed = Object.keys(shared).filter((file) => shared[file].includes("from '@/features/"))
  expect(crossed).toEqual([])
})
