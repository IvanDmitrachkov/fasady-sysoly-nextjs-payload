import { readCatalog } from '@/catalog/read'
import { EntryImage } from '../catalog-ui'
import { JournalSpread } from '../journal-spread'

export const metadata = { title: 'Наши работы' }
export const dynamic = 'force-dynamic'

export default async function WorksPage() {
  const entries = await readCatalog('work')
  return (
    <section className="editorial section shell">
      <h1>Наши работы</h1>
      {entries.length ? (
        <div className="journal">
          {entries.map((entry) => (
            <JournalSpread key={entry.id} title={entry.title} description={entry.description} visual={<EntryImage entry={entry} />} />
          ))}
        </div>
      ) : <p className="intro">Фотографии появятся после публикации.</p>}
    </section>
  )
}
