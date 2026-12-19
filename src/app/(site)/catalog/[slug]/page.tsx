import { notFound } from 'next/navigation'
import { readEntry } from '@/catalog/read'
import { EntryDetail } from '../../catalog-ui'

export const dynamic = 'force-dynamic'

async function getProduct({ params }: PageProps<'/catalog/[slug]'>) {
  const entry = await readEntry((await params).slug)
  if (!entry || entry.kind !== 'product') notFound()
  return entry
}

export async function generateMetadata(props: PageProps<'/catalog/[slug]'>) {
  return { title: (await getProduct(props)).title }
}

export default async function ProductPage(props: PageProps<'/catalog/[slug]'>) {
  return <EntryDetail entry={await getProduct(props)} />
}
