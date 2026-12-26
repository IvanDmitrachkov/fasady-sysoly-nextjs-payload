import type { Catalog, Media } from '@/payload-types'
import { readPrices } from '@/catalog/read'
import Image from 'next/image'
import Link from 'next/link'
import { Inquiry } from './inquiry'
import { MediaImage } from './media-image'

const columnSizes = '(max-width: 760px) calc(100vw - 2rem), (max-width: 1420px) 57vw, 820px'

export function entryPath(entry: Catalog) {
  if (entry.kind === 'work') return '/works'
  return (entry.kind === 'service' ? '/services/' : '/catalog/') + entry.slug
}

export function sectionPath(slug: string, model?: string) {
  const params = new URLSearchParams({ group: slug })
  return '/catalog?' + params + (model ? '#' + modelAnchor(model) : '')
}

export function modelAnchor(slug: string) {
  return 'model-' + slug
}

export function imageFrom(field: Catalog['cover']): Media | undefined {
  return typeof field === 'object' && field?.url ? field : undefined
}

export function firstCatalogPhoto(entry: Catalog) {
  return entry.gallery?.map(({ image }) => imageFrom(image)).find(Boolean)
}

export function FacadeThumbnail({ entry }: { entry: Catalog }) {
  const thumbnail = imageFrom(entry.thumbnail)
  if (!thumbnail?.url) return null

  return (
    <figure className="facade-thumbnail">
      <div>
        <Image src={thumbnail.url} alt={thumbnail.alt || entry.title} fill sizes={columnSizes} />
      </div>
    </figure>
  )
}

export function EntryImage({ entry, detail = false }: { entry: Catalog; detail?: boolean }) {
  const cover = entry.kind === 'product' ? firstCatalogPhoto(entry) : imageFrom(entry.cover)
  const diagram = imageFrom(entry.diagram)
  const media = cover ?? diagram
  return (
    <div className={'entry-image' + (!cover && diagram ? ' diagram-image' : '') + (detail ? ' detail-image' : '')}>
      {media?.url ? (
        <Image
          src={media.url}
          alt={media.alt || entry.title}
          fill
          sizes={columnSizes}
          loading={detail ? 'eager' : 'lazy'}
        />
      ) : <p className="entry-image-placeholder">Фото пока нет</p>}
    </div>
  )
}

function galleryPhotos(entry: Catalog) {
  return (entry.gallery ?? []).flatMap(({ image, id }) => {
    const media = imageFrom(image)
    return media?.url ? [{
      key: id ?? media.id,
      src: media.url,
      alt: media.alt || entry.title,
    }] : []
  })
}

function FacadePhotoGrid({ photos }: { photos: ReturnType<typeof galleryPhotos> }) {
  return (
    <div className="facade-photo-grid">
      {photos.map(({ key, src, alt }, index) => {
        const fullWidth = index === photos.length - 1 && photos.length % 2 === 1
        const sizes = fullWidth
          ? '(max-width: 760px) calc(100vw - 2rem), (max-width: 1420px) calc(100vw - 5rem), 1340px'
          : columnSizes
        return (
          <figure className="facade-photo" key={key}>
            <Image src={src} alt={alt} fill sizes={sizes} />
          </figure>
        )
      })}
    </div>
  )
}

export async function EntryDetail({ entry }: { entry: Catalog }) {
  const prices = await readPrices(entry.id)
  const section = typeof entry.section === 'object' ? entry.section : undefined
  const service = entry.kind === 'service'
  const diagram = imageFrom(entry.diagram)
  const product = entry.kind === 'product'
  const cover = imageFrom(entry.cover)
  const thumbnail = product ? imageFrom(entry.thumbnail) : undefined
  const photos = product ? galleryPhotos(entry) : []
  const services = (entry.services ?? []).filter(
    (item): item is Catalog => typeof item === 'object' && item.kind === 'service' && item._status === 'published',
  )
  const parent = service ? '/services' : section ? sectionPath(section.slug, entry.slug) : '/catalog'
  return (
    <>
      <article className="editorial section shell">
        <Link href={parent} className="back-link">← {service ? 'Все услуги' : (section?.title ?? 'Каталог')}</Link>
        <div className={product ? 'facade-intro' : 'detail-grid'}>
          {product ? thumbnail && <FacadeThumbnail entry={entry} /> : <EntryImage entry={entry} detail />}
          <div className="entry-copy">
            <h1>{entry.title}</h1>
            <p className="intro">{entry.description}</p>
            {(entry.specs?.length || (!prices.length && (entry.price || entry.leadTime))) ? (
              <dl className="specs">
                {entry.specs?.map(({ id, label, value }) => <div key={id ?? label}><dt>{label}</dt><dd>{value}</dd></div>)}
                {!prices.length && entry.price && <div><dt>Цена</dt><dd>{entry.price}</dd></div>}
                {!prices.length && entry.leadTime && <div><dt>Срок</dt><dd>{entry.leadTime}</dd></div>}
              </dl>
            ) : null}
            {prices.length > 0 && (
              <div className="detail-prices">
                <h2>Цены</h2>
                <dl className="specs">
                  {prices.map(({ id, title, price, leadTime, notes }) => (
                    <div key={id}>
                      <dt>{title}</dt>
                      <dd>{price}{leadTime && <><br />{leadTime}</>}{notes && <><br />{notes}</>}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
            {services.length > 0 && (
              <div className="detail-services">
                <h2>Покрытия</h2>
                {services.map((item) => <Link className="chip" href={entryPath(item)} key={item.id}>{item.title}</Link>)}
              </div>
            )}
            {!product && <Link className="promo-button" href={'/order?item=' + entry.slug}>Запросить расчёт</Link>}
          </div>
        </div>
        {photos.length > 0 && (
          <section className="facade-photo-section" aria-labelledby="facade-photo-heading">
            <h2 id="facade-photo-heading">Фасад в деталях</h2>
            <FacadePhotoGrid photos={photos} />
          </section>
        )}
        {diagram?.url && (product || cover) && (
          <figure className="drawing">
            <figcaption>Схема</figcaption>
            <MediaImage media={diagram} sizes="(max-width: 760px) calc(100vw - 2rem), 900px" />
          </figure>
        )}
      </article>
      {product && <Inquiry title={entry.title} />}
    </>
  )
}
