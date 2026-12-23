import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { readSiteSettings } from '@/site/read'
import { connection } from 'next/server'
import '@fontsource-variable/golos-text'
import './styles.css'
import { SiteInquiry } from './facade-inquiry'
import { factoryMap } from './factory-map'

export const metadata: Metadata = {
  icons: { icon: { url: '/logo.png', type: 'image/png' } },
  title: { default: 'Фасады Сысолы — мебельные фасады на заказ', template: '%s | Фасады Сысолы' },
  description: 'Фабрика мебельных фасадов в Сыктывкаре. Изготовление по размерам, фрезеровка, интегрированные ручки, эмаль и плёнка ПВХ.',
}

const menu = [
  ['/catalog', 'Каталог'],
  ['/prices', 'Цены'],
  ['/order', 'Как заказать'],
  ['/contacts', 'Контакты'],
]

function Brand({ sizes }: { sizes: string }) {
  return (
    <Link href="/" className="brand">
      <Image className="brand-logo" src="/logo.png" width={144} height={154} alt="" sizes={sizes} />
      <span>Фасады Сысолы</span>
    </Link>
  )
}

export default async function Layout({ children }: { children: ReactNode }) {
  await connection()
  const { address, email, phone, phoneLink, schedule } = await readSiteSettings()
  return (
    <html lang="ru">
      <body>
        <header className="site-header">
          <div className="shell header-inner">
            <Brand sizes="(max-width: 780px) 26px, 40px" />
            <nav aria-label="Основное меню">
              {menu.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
            </nav>
            {phone && <a className="header-phone" href={phoneLink}>{phone}</a>}
          </div>
        </header>
        <main className="site-main">
          {children}
          <SiteInquiry email={email} phone={phone} phoneLink={phoneLink} />
        </main>
        <footer className="site-footer">
          <div className="shell footer-inner">
            <div className="footer-brand">
              <Brand sizes="(max-width: 900px) 45px, 68px" />
              <p>Мебельные фасады на заказ</p>
            </div>
            <nav className="footer-nav" aria-labelledby="footer-nav-heading">
              <h2 id="footer-nav-heading">Разделы сайта</h2>
              <ul>
                {menu.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}
              </ul>
            </nav>
            <div className="footer-contacts">
              <h2>Связаться с нами</h2>
              {phone && <a className="footer-phone" href={phoneLink}>{phone}</a>}
              {email && <a href={'mailto:' + email}>{email}</a>}
              {address && (
                <a className="footer-address" href={factoryMap}>
                  {address} <span aria-hidden="true">↗</span>
                </a>
              )}
              {schedule && <p>{schedule}</p>}
            </div>
          </div>
        </footer>
      </body>
    </html>
  )
}
