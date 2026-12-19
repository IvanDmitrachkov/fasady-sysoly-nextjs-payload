import config from '@/payload.config'
import Link from 'next/link'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Новости' }

export default async function NewsPage({ searchParams }: PageProps<'/news'>) {
  const { page: pageParam } = await searchParams
  const page = typeof pageParam === 'string' ? Number(pageParam) : 1
  const payload = await getPayload({ config })
  const { docs, hasNextPage, hasPrevPage, nextPage, prevPage } = await payload.find({
    collection: 'news',
    overrideAccess: false,
    depth: 0,
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    limit: 12,
    sort: '-publishedAt',
  })

  const date = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone: 'Europe/Moscow' })

  return (
    <section className="section shell news-shell">
      <h1 className="text-4xl font-semibold">Новости</h1>
      {docs.length ? (
        <ul className="mt-6 divide-y divide-stone-200">
          {docs.map((news) => (
            <li key={news.id} className="py-5">
              <time dateTime={news.publishedAt} className="text-sm text-stone-600">
                {date.format(new Date(news.publishedAt))}
              </time>
              <h2 className="mt-1 text-xl font-medium">
                <Link href={`/news/${news.slug}`} className="hover:underline">{news.title}</Link>
              </h2>
            </li>
          ))}
        </ul>
      ) : <p className="mt-6 text-stone-600">На этой странице пока нет новостей.</p>}
      {(hasPrevPage || hasNextPage) && (
        <nav aria-label="Страницы новостей" className="mt-6 flex gap-6 underline">
          {hasPrevPage && <Link href={`/news?page=${prevPage}`}>Назад</Link>}
          {hasNextPage && <Link href={`/news?page=${nextPage}`}>Дальше</Link>}
        </nav>
      )}
    </section>
  )
}
