import Link from 'next/link'
import { additionalContactHref } from '@/site/contact-links'
import { readSiteSettings } from '@/site/read'
import { FactoryMap, factoryMap } from '../factory-map'

export const metadata = { title: 'Контакты' }

export default async function ContactsPage() {
  const { address, email, phone, phoneLink, schedule, socialUrl, additionalContacts } = await readSiteSettings()
  return (
    <section className="section shell">
      <h1>Контакты</h1>
      <div className="contact-grid">
        <div className="contact-panel">
          <h2>Фабрика «Фасады Сысолы»</h2>
          <p>{address}</p><p>{schedule}</p>
          <a className="text-link" href={factoryMap}>Открыть в Яндекс Картах ↗</a>
        </div>
        <div className="contact-panel">
          <h2>Связаться с нами</h2>
          {phone && <p><a href={phoneLink}>{phone}</a></p>}
          {email && <p><a href={'mailto:' + email}>{email}</a></p>}
          {socialUrl && <p><a href={socialUrl}>ВКонтакте ↗</a></p>}
          {additionalContacts?.map(({ id, title, type, value }) => {
            const href = additionalContactHref(type, value)
            return <p key={id}>{title} — {href ? <a href={href}>{value}</a> : value}</p>
          })}
          <Link className="button" href="/order">Запросить расчёт</Link>
        </div>
      </div>
      <FactoryMap />
    </section>
  )
}
