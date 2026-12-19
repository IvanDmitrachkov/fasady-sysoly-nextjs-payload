import { notFound } from 'next/navigation'
import { readEntry } from '@/catalog/read'
import { EntryDetail } from '../../catalog-ui'

export const dynamic = 'force-dynamic'

async function getService({ params }: PageProps<'/services/[slug]'>) {
  const entry = await readEntry((await params).slug)
  if (!entry || entry.kind !== 'service') notFound()
  return entry
}

export async function generateMetadata(props: PageProps<'/services/[slug]'>) {
  return { title: (await getService(props)).title }
}

export default async function ServicePage(props: PageProps<'/services/[slug]'>) {
  return <EntryDetail entry={await getService(props)} />
}
