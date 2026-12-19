import { readSiteSettings } from '@/site/read'
import { FacadeInquiry } from './facade-inquiry'

export async function Inquiry({ title }: { title?: string }) {
  const { email, phone, phoneLink } = await readSiteSettings()
  return <FacadeInquiry title={title} email={email} phone={phone} phoneLink={phoneLink} />
}
