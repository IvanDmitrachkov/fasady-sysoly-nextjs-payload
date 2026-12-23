import config from '@/payload.config'
import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import Link from 'next/link'
import { MediaImage } from '../../media-image'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import { cache } from 'react'

export const dynamic = 'force-dynamic'

const articleImageSizes = '(max-width: 792px) calc(100vw - 2rem), 760px'

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  upload: (args) => {
    const { node } = args
    if (node.relationTo !== 'media') {
      const fallback = defaultConverters.upload
      return typeof fallback === 'function' ? fallback(args) : fallback
    }
    const media = node.value
    if (!media || typeof media !== 'object') return null

    const alt = typeof node.fields?.alt === 'string' ? node.fields.alt : undefined
    return <MediaImage media={media} alt={alt} sizes={articleImageSizes} className="h-auto max-w-full" />
  },
})

const findNews = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const { docs: [news] } = await payload.find({
    collection: 'news',
    overrideAccess: false,
    depth: 1,
    limit: 1,
    where: { slug: { equals: slug } },
  })
  if (!news) notFound()
  return news
})

export async function generateMetadata({ params }: PageProps<'/news/[slug]'>) {
  const { slug } = await params
  return { title: (await findNews(slug)).title }
}

export default async function NewsDetail({ params }: PageProps<'/news/[slug]'>) {
  const { slug } = await params
  const news = await findNews(slug)
  const cover = news.cover && typeof news.cover === 'object' ? news.cover : null

  return (
    <article className="section shell news-shell">
      <Link href="/news" className="underline">Все новости</Link>
      <h1 className="mt-6 text-4xl font-semibold">{news.title}</h1>
      <time dateTime={news.publishedAt} className="mt-3 block text-sm text-stone-600">
        {new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone: 'Europe/Moscow' }).format(new Date(news.publishedAt))}
      </time>
      {cover?.url && (
        <MediaImage media={cover} sizes={articleImageSizes} className="mt-6 h-auto w-full rounded" />
      )}
      <RichText data={news.body} converters={converters} className="mt-6 space-y-4 leading-relaxed [&_a]:underline [&_h2]:text-2xl [&_h3]:text-xl [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6" />
    </article>
  )
}
