import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { readSiteSettings } from '@/site/read'
import { connection } from 'next/server'
import '@fontsource-variable/golos-text'
import './styles.css'
import { SiteInquiry } from './facade-inquiry'

export const metadata: Metadata = {
  icons: { icon: { url: '/logo.png', type: 'image/png' } },
  title: { default: 'Фасады Сысолы — мебельные фасады на заказ', template: '%s | Фасады Сысолы' },
  description: 'Фабрика мебельных фасадов в Сыктывкаре. Изготовление по размерам, фрезеровка, интегрированные ручки, эмаль и плёнка ПВХ.',
}

const menu = [
  ['/catalog', 'Каталог'],
  ['/services', 'Услуги'],
  ['/prices', 'Цены'],
  ['/order', 'Как заказать'],
  ['/contacts', 'Контакты'],
]

function Brand() {
  return (
    <Link href="/" className="brand">
      <Image className="brand-logo" src="/logo.png" width={378} height={404} alt="" unoptimized />
      <span>Фасады Сысолы</span>
    </Link>
  )
}

export default async function Layout({ children }: { children: ReactNode }) {
  await connection()
  const { address, email, phone, phoneLink } = await readSiteSettings()
  return (
    <html lang="ru">
      <body>
        <header className="site-header">
          <div className="shell header-inner">
            <Brand />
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
            <Brand />
            <div className="footer-links">
              <Link href="/catalog">Каталог</Link><Link href="/services">Услуги</Link>
              <Link href="/prices">Цены</Link>
            </div>
            <div className="footer-contacts">{address && <p>{address}</p>}{phone && <a href={phoneLink}>{phone}</a>}</div>
          </div>
        </footer>
      </body>
    </html>
  )
}
