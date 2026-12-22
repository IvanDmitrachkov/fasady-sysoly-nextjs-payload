import { readPrices } from '@/catalog/read'
import type { Price } from '@/payload-types'

export const metadata = { title: 'Цены' }
export const dynamic = 'force-dynamic'

export default async function PricesPage() {
  const docs = await readPrices()
  const groups = new Map<number | string, { title: string; position: number; rows: Price[] }>()
  for (const row of docs) {
    const group = typeof row.priceGroup === 'object' ? row.priceGroup : undefined
    const title = group?.title ?? row.group ?? 'Другие позиции'
    const key = group?.id ?? title
    const existing = groups.get(key)
    if (existing) existing.rows.push(row)
    else groups.set(key, { title, position: group?.position ?? 100, rows: [row] })
  }
  const sortedGroups = [...groups].sort(([, a], [, b]) => a.position - b.position || a.title.localeCompare(b.title, 'ru'))

  return (
    <section className="editorial section shell">
      <h1>Цены</h1>
      <p className="intro">Стоимость изготовления и отделки фасадов. Итоговый расчёт по вашим размерам можно запросить ниже.</p>
      {groups.size ? (
        <div className="price-list">
          {sortedGroups.map(([key, { title, rows }], index) => (
            <div
              className="price-list-scroll"
              key={key}
              role="region"
              aria-labelledby={`price-group-${index}`}
              tabIndex={0}
            >
              <table className="price-list-table">
                <caption id={`price-group-${index}`}>{title}</caption>
                <thead><tr><th scope="col">Изделие или услуга</th><th scope="col">Цена</th><th scope="col">Срок</th></tr></thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <th scope="row">{row.title}{row.notes && <small>{row.notes}</small>}</th>
                      <td>{row.price}</td>
                      <td>{row.leadTime || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      ) : <p className="price-list-empty">Прайс-лист пока готовится.</p>}
    </section>
  )
}
