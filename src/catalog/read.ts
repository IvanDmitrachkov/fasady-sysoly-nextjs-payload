import type { Catalog } from '@/payload-types'
import config from '@/payload.config'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

export const readCatalog = cache(async (filter: Catalog['kind'] | number) => {
  const payload = await getPayload({ config })
  const where: Where = typeof filter === 'number'
    ? { kind: { equals: 'product' }, section: { equals: filter } }
    : { kind: { equals: filter } }
  return (await payload.find({
    collection: 'catalog', overrideAccess: false, draft: false, depth: 1,
    where, sort: ['position', 'title'], pagination: false,
  })).docs
})

export const readEntry = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const { docs: [entry] } = await payload.find({
    collection: 'catalog', overrideAccess: false, draft: false, depth: 1,
    where: { slug: { equals: slug } }, limit: 1,
  })
  return entry
})

export const readPrices = cache(async (item?: number) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'prices',
    overrideAccess: false,
    draft: false,
    depth: item === undefined ? 1 : 0,
    where: item === undefined ? undefined : { item: { equals: item } },
    pagination: false,
    sort: ['position', 'title', 'id'],
  })
  return docs
})

export const readCatalogSections = cache(async () => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'catalog-sections', overrideAccess: false, depth: 1,
    pagination: false, sort: ['position', 'title', 'id'],
  })
  return docs
})
