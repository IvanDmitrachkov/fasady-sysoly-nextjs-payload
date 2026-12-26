type CatalogDisplayItem = {
  id: number
  title: string
  position?: number | null
}

const titleCollator = new Intl.Collator('ru')

export function compareCatalogDisplayOrder(a: CatalogDisplayItem, b: CatalogDisplayItem) {
  return (a.position ?? 100) - (b.position ?? 100)
    || titleCollator.compare(a.title, b.title)
    || a.id - b.id
}
