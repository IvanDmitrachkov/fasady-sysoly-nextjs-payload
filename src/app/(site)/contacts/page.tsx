import Link from 'next/link'
import { readSiteSettings } from '@/site/read'

export const metadata = { title: 'Контакты' }

export default async function ContactsPage() {
  const { address, email, mapLink, phone, phoneLink, schedule, socialUrl } = await readSiteSettings()
  return (
    <section className="section shell">
      <h1>Контакты</h1>
      <div className="contact-grid">
        <div className="contact-panel">
          <h2>Фабрика «Фасады Сысолы»</h2>
          <p>{address}</p><p>{schedule}</p>
          {mapLink && <a className="text-link" href={mapLink}>Открыть на карте ↗</a>}
        </div>
        <div className="contact-panel">
          <h2>Связаться с нами</h2>
          {phone && <p><a href={phoneLink}>{phone}</a></p>}
          {email && <p><a href={'mailto:' + email}>{email}</a></p>}
          {socialUrl && <p><a href={socialUrl}>ВКонтакте ↗</a></p>}
          <Link className="button" href="/order">Запросить расчёт</Link>
        </div>
      </div>
    </section>
  )
}
