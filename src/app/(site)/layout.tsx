import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import './styles.css'

export const metadata: Metadata = {
  title: { default: 'Фасады Сысолы', template: '%s | Фасады Сысолы' },
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body className="bg-stone-50 text-stone-950 antialiased">
        <header className="border-b border-stone-200">
          <div className="mx-auto max-w-3xl px-6 py-5">
            <Link href="/news" className="font-semibold">Фасады Сысолы</Link>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-6 py-12">{children}</main>
      </body>
    </html>
  )
}
