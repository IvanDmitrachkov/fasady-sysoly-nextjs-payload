import Image from 'next/image'
import Link from 'next/link'
import type { Catalog, Homepage, Media } from '@/payload-types'
import { readHomepage, readSiteSettings } from '@/site/read'
import { entryPath, imageFrom, sectionPath } from './catalog-ui'

function Visual({ image, decorative, priority }: {
  image?: number | Media | null
  decorative?: boolean
  priority?: boolean
}) {
  const media = imageFrom(image)
  if (!media?.url) return null
  return (
    <Image
      src={media.url}
      alt={decorative ? '' : media.alt}
      fill
      preload={priority}
      sizes="(max-width: 700px) 100vw, 55vw"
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
      {section && <Link className="showroom-button" href={sectionPath(section.slug)}>{block.linkLabel}</Link>}
    </div>
  )
}

export default async function Home() {
  const [home, settings] = await Promise.all([readHomepage(), readSiteSettings()])
  const { hero, milling, handles, radius, services } = home
  const { address, email, mapLink, phone, phoneLink, schedule, delivery, warranty } = settings
  const quickLinks = (home.quickLinks ?? []).flatMap((link) => {
    const href = quickLinkPath(link)
    return href ? [{ ...link, href }] : []
  })
  const models = (milling?.models ?? []).flatMap(({ item, image, id, label }) =>
    publishedItem(item) && item.kind === 'product' ? [{ item, image, id, label }] : [],
  )
  const featuredServices = (services?.items ?? []).flatMap(({ item, image, id, label }) =>
    publishedItem(item) && item.kind === 'service' ? [{ item, image, id, label }] : [],
  )

  return (
    <div className="showroom">
      <section className="showroom-hero" aria-labelledby="hero-title">
        <div className="showroom-collage" aria-hidden="true">
          <div className="collage-left"><Visual image={hero?.left} decorative priority /></div>
          <div className="collage-top"><Visual image={hero?.top} decorative /></div>
          <div className="collage-side"><Visual image={hero?.side} decorative /></div>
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
            <div className="showroom-visual"><Visual image={milling.cover} /></div>
            {models.length > 0 && (
              <div className="milling-samples">
                {models.map(({ item, image, id, label }) => (
                  <Link key={id ?? item.id} href={typeof item.section === 'object' && item.section ? sectionPath(item.section.slug, item.slug) : entryPath(item)}>
                    <div className="showroom-visual"><Visual image={image ?? item.cover} decorative /></div>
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
            <div className="showroom-visual"><Visual image={handles.cover} /></div>
            {handles.detail && <div className="showroom-visual handle-detail"><Visual image={handles.detail} /></div>}
          </div>
          <ShowcaseCaption block={handles} />
        </section>
      )}

      {radius?.title && (
        <section className="shell showroom-section">
          <h2 className="showroom-multiline">{radius.title}</h2>
          <div className="showroom-gallery radius-gallery">
            <div className="showroom-visual"><Visual image={radius.cover} /></div>
          </div>
          <ShowcaseCaption block={radius} />
        </section>
      )}

      {services?.title && (
        <section className="shell showroom-section">
          <h2>{services.title}</h2>
          {featuredServices.length > 0 && (
            <div className="showroom-services">
              {featuredServices.map(({ item, image, id, label }) => (
                <Link key={id ?? item.id} href={entryPath(item)}>
                  <div className="showroom-visual"><Visual image={image ?? item.cover} decorative /></div>
                  <h3>{label || item.title}</h3>
                </Link>
              ))}
            </div>
          )}
          <div className="showroom-centered"><Link className="showroom-button" href="/services">{services.linkLabel}</Link></div>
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
        </div>
        {mapLink && (
          <a className="showroom-map" href={mapLink}>
            <div className="showroom-visual"><Visual image={home.contactsImage} decorative /></div>
            <span className="showroom-button">Открыть на карте ↗</span>
          </a>
        )}
      </section>
    </div>
  )
}
