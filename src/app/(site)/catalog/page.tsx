import Image from 'next/image'
import Link from 'next/link'
import { readCatalog, readCatalogSections } from '@/catalog/read'
import { CatalogModelGallery, entryPath, EntryImage, FacadeThumbnail, firstCatalogPhoto, imageFrom, sectionPath } from '../catalog-ui'
import { JournalSpread } from '../journal-spread'

export const metadata = { title: 'Каталог фасадов' }
export const dynamic = 'force-dynamic'

export default async function CatalogPage({ searchParams }: PageProps<'/catalog'>) {
  const { group, model } = await searchParams
  const sections = await readCatalogSections()
  const section = sections.find(({ slug }) => slug === group)
  const sectionCover = imageFrom(section?.cover)
  const entries = section ? await readCatalog(section.id) : []
  const selected = entries.find(({ slug }) => slug === model)
  const models = selected ? [selected, ...entries.filter(({ id }) => id !== selected.id)] : entries

  return (
    <section className="editorial section shell">
      <header className="catalog-heading">
        <h1>{section?.title ?? 'Каталог фасадов'}</h1>
        <p className="intro">{section?.description ?? 'Спокойные линии, мягкие изгибы и рельеф, который оживает на свету. Найдите настроение для своей кухни.'}</p>
      </header>
      {section && (
        <Link className="catalog-back text-link" href={'/catalog#' + section.slug}>← К разворотам каталога</Link>
      )}
      {sectionCover?.url && (
        <div className="journal-visual catalog-section-banner">
          <Image
            src={sectionCover.url}
            alt={sectionCover.alt}
            fill
            sizes="(max-width: 760px) calc(100vw - 2rem), (max-width: 1420px) calc(100vw - 5rem), 1340px"
          />
        </div>
      )}
      {!section ? (
        <div className="journal catalog-stories">
          {sections.map((story) => {
            const cover = imageFrom(story.cover)
            const detail = imageFrom(story.detail)
            return (
              <JournalSpread
                key={story.id}
                id={story.slug}
                title={story.title}
                description={story.intro}
                visual={cover?.url && detail?.url ? (
                  <div className="catalog-story-pair">
                    <div><Image src={cover.url} alt={cover.alt} fill sizes="(max-width: 760px) 65vw, 46vw" /></div>
                    <div><Image src={detail.url} alt={detail.alt} fill sizes="(max-width: 760px) 35vw, 24vw" /></div>
                  </div>
                ) : cover?.url && (
                  <Image src={cover.url} alt={cover.alt} fill sizes="(max-width: 760px) 100vw, 90vw" />
                )}
                footerAction={
                  <Link
                    className="promo-link"
                    href={sectionPath(story.slug)}
                    aria-label={'Открыть все варианты — ' + story.title.toLowerCase()}
                  >
                    Открыть все варианты <span aria-hidden="true">↗</span>
                  </Link>
                }
              />
            )
          })}
        </div>
      ) : models.length ? (
        <div className="journal catalog-stories">
          {models.map((entry) => {
            const primary = firstCatalogPhoto(entry) ?? imageFrom(entry.diagram)
            const thumbnail = primary ? undefined : imageFrom(entry.thumbnail)

            return (
              <JournalSpread
                key={entry.id}
                id={'model-' + entry.slug}
                title={entry.title}
                description={entry.description}
                visual={
                  thumbnail
                    ? <FacadeThumbnail entry={entry} />
                    : <EntryImage entry={entry} />
                }
                gallery={<CatalogModelGallery entry={entry} mainImage={primary ?? thumbnail} />}
                footerAction={
                  <Link className="promo-link" href={entryPath(entry)} aria-label={'Открыть модель — ' + entry.title}>
                    Открыть модель <span aria-hidden="true">↗</span>
                  </Link>
                }
              />
            )
          })}
        </div>
      ) : <p>В этом разделе пока нет опубликованных изделий.</p>}
    </section>
  )
}
