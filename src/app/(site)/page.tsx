import Image from 'next/image'
import Link from 'next/link'
import { compareCatalogDisplayOrder } from '@/catalog/display-order'
import type { Catalog, Homepage, Media } from '@/payload-types'
import { readHomepage, readSiteSettings } from '@/site/read'
import { entryPath, firstCatalogPhoto, imageFrom, sectionPath } from './catalog-ui'
import { FactoryMap, factoryMap } from './factory-map'

function Visual({ image, decorative, priority, sizes }: {
  image?: number | Media | null
  decorative?: boolean
  priority?: boolean
  sizes: string
}) {
  const media = imageFrom(image)
  if (!media?.url) return null
  return (
    <Image
      src={media.url}
      alt={decorative ? '' : media.alt}
      fill
      preload={priority}
      sizes={sizes}
    />
  )
}

function publishedItem(item: Catalog | number | null | undefined): item is Catalog {
  return typeof item === 'object' && item?._status === 'published'
}

function quickLinkPath({ type, target }: NonNullable<Homepage['quickLinks']>[number]) {
  if (type !== 'content') return '/' + type
  if (target?.relationTo === 'catalog' && publishedItem(target.value)) return entryPath(target.value)
  if (target?.relationTo === 'catalog-sections' && typeof target.value === 'object') return sectionPath(target.value.slug)
}

function ShowcaseCaption({ block }: { block: Homepage['radius'] }) {
  const section = typeof block.section === 'object' ? block.section : undefined
  return (
    <div className="showroom-caption">
      <p>{block.description}</p>
      {section && (
        <Link className="promo-link" href={sectionPath(section.slug)}>
          {block.linkLabel} <span aria-hidden="true">↗</span>
        </Link>
      )}
    </div>
  )
}

export default async function Home() {
  const [home, settings] = await Promise.all([readHomepage(), readSiteSettings()])
  const { hero, milling, handles, radius } = home
  const { address, email, phone, phoneLink, schedule, delivery, warranty } = settings
  const quickLinks = (home.quickLinks ?? []).flatMap((link) => {
    const href = quickLinkPath(link)
    return href ? [{ ...link, href }] : []
  })
  const models = (milling?.models ?? []).flatMap(({ item, image, id, label }) =>
    publishedItem(item) && item.kind === 'product' ? [{ item, image, id, label }] : [],
  ).sort((a, b) => compareCatalogDisplayOrder(a.item, b.item))

  return (
    <div className="showroom">
      <section className="showroom-hero" aria-labelledby="hero-title">
        <div className="showroom-collage" aria-hidden="true">
          <div className="collage-left"><Visual image={hero?.left} decorative priority sizes="(max-width: 700px) 51vw, 34vw" /></div>
          <div className="collage-top"><Visual image={hero?.top} decorative sizes="(max-width: 700px) 45vw, 36vw" /></div>
          <div className="collage-side"><Visual image={hero?.side} decorative sizes="14vw" /></div>
        </div>
        <div className="shell showroom-hero-copy">
          <h1 id="hero-title" className="showroom-multiline">{hero?.title || 'Фасады Сысолы'}</h1>
          {hero?.description && <p>{hero.description}</p>}
          <Link className="showroom-primary" href="/order">Запросить расчёт</Link>
        </div>
      </section>

      {quickLinks.length > 0 && (
        <nav className="shell showroom-chips" aria-label="Каталог и услуги">
          {quickLinks.map(({ id, href, label }) => <Link key={id ?? href} href={href}>{label}</Link>)}
        </nav>
      )}

      {milling?.title && (
        <section className="shell showroom-section">
          <h2 className="showroom-multiline">{milling.title}</h2>
          <div className="showroom-gallery milling-gallery">
            <div className="showroom-visual"><Visual image={milling.cover} sizes="(max-width: 700px) calc(100vw - 2rem), (max-width: 1420px) 55vw, 740px" /></div>
            {models.length > 0 && (
              <div className="milling-samples">
                {models.map(({ item, image, id, label }) => (
                  <Link key={id ?? item.id} href={typeof item.section === 'object' && item.section ? sectionPath(item.section.slug, item.slug) : entryPath(item)}>
                    <div className="showroom-visual"><Visual image={image ?? firstCatalogPhoto(item)} decorative sizes="(max-width: 700px) 46vw, (max-width: 1420px) 21vw, 290px" /></div>
                    <span>{label || item.title}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <ShowcaseCaption block={milling} />
        </section>
      )}

      {handles?.title && (
        <section className="shell showroom-section">
          <h2 className="showroom-multiline">{handles.title}</h2>
          <div className="showroom-gallery handles-gallery">
            <div className="showroom-visual"><Visual image={handles.cover} sizes="(max-width: 700px) 57vw, (max-width: 1420px) 55vw, 740px" /></div>
            {handles.detail && <div className="showroom-visual handle-detail"><Visual image={handles.detail} sizes="(max-width: 1420px) 43vw, 580px" /></div>}
          </div>
          <ShowcaseCaption block={handles} />
        </section>
      )}

      {radius?.title && (
        <section className="shell showroom-section">
          <h2 className="showroom-multiline">{radius.title}</h2>
          <div className="showroom-gallery radius-gallery">
            <div className="showroom-visual"><Visual image={radius.cover} sizes="(max-width: 700px) calc(100vw - 2rem), (max-width: 1420px) calc(100vw - 5rem), 1340px" /></div>
          </div>
          <ShowcaseCaption block={radius} />
        </section>
      )}

      <section className="shell showroom-section showroom-benefits">
        <h2>Почему мы</h2>
        {home.benefits?.map(({ id, title, description }) => <div key={id ?? title}><h3>{title}</h3><p>{description}</p></div>)}
        {warranty && <div><h3>Гарантия</h3><p>{warranty}</p></div>}
        {delivery && <div><h3>Доставка</h3><p>{delivery}</p></div>}
      </section>

      <section className="shell showroom-section showroom-contacts" id="contacts">
        <div>
          <h2>Контакты</h2>
          {phone && <p><a href={phoneLink}>{phone}</a></p>}
          {email && <p><a href={'mailto:' + email}>{email}</a></p>}
          {schedule && <p>{schedule}</p>}
          {address && <p>{address}</p>}
          <a className="showroom-button" href={factoryMap}>Открыть в Яндекс Картах ↗</a>
        </div>
        <FactoryMap />
      </section>
    </div>
  )
}
