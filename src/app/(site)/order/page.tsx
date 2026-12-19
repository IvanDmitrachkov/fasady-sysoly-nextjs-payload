import { RichText } from '@payloadcms/richtext-lexical/react'
import { readEntry } from '@/catalog/read'
import { readOrderPage, readSiteSettings } from '@/site/read'
import { Inquiry } from '../inquiry'

export const metadata = { title: 'Как заказать' }
export const dynamic = 'force-dynamic'

export default async function OrderPage({ searchParams }: PageProps<'/order'>) {
  const { item } = await searchParams
  const [entry, { delivery, warranty }, { instructions }] = await Promise.all([
    typeof item === 'string' ? readEntry(item) : undefined,
    readSiteSettings(),
    readOrderPage(),
  ])
  return (
    <>
      <section className="section shell">
        <h1>Как заказать</h1>
        {entry && <p className="selected-item">Вы выбрали: {entry.title}</p>}
        {instructions && <RichText data={instructions} className="steps" />}
        {(delivery || warranty) && <div className="order-terms">
          <h2>Доставка и гарантия</h2>
          <p>{[delivery, warranty].filter(Boolean).join(' ')}</p>
        </div>}
      </section>
      <Inquiry title={entry?.title} />
    </>
  )
}
