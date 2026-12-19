import type { Catalog } from '../payload-types'
import { APIError, type Payload, type PayloadRequest } from 'payload'

export async function resolveCatalogClassification(payload: Payload, category: string, req?: PayloadRequest): Promise<Pick<Catalog, 'kind' | 'section'>> {
  if (category === 'service' || category === 'work') return { kind: category }
  const { docs: [section] } = await payload.find({
    collection: 'catalog-sections',
    where: { slug: { equals: category } },
    limit: 1,
    depth: 0,
    overrideAccess: false,
    req,
  })
  if (!section) throw new APIError('Раздел каталога не найден: ' + category, 400)
  return { kind: 'product' as const, section: section.id }
}
