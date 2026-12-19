import Link from 'next/link'
import { readCatalog } from '@/catalog/read'
import { entryPath, EntryImage } from '../catalog-ui'
import { JournalSpread } from '../journal-spread'

export const metadata = { title: 'Покрытия и услуги' }
export const dynamic = 'force-dynamic'

export default async function ServicesPage() {
  const entries = await readCatalog('service')
  return (
    <section className="editorial section shell">
      <h1>Покрытия и услуги</h1>
      <p className="intro">Подберите отделку для фасадов и уточните условия работ.</p>
      {entries.length ? (
        <div className="journal">
          {entries.map((entry) => (
            <JournalSpread key={entry.id} title={entry.title} description={entry.description} visual={<EntryImage entry={entry} />}>
              <Link href={entryPath(entry)} className="promo-link">Подробнее <span aria-hidden="true">↗</span></Link>
            </JournalSpread>
          ))}
        </div>
      ) : <p>Информация об услугах появится после публикации.</p>}
    </section>
  )
}
