'use client'

import type { FormEvent } from 'react'
import { usePathname } from 'next/navigation'

type InquiryContacts = { email?: string; phone?: string; phoneLink?: string }

export function SiteInquiry(contacts: InquiryContacts) {
  const pathname = usePathname()
  // These pages supply the selected model to their own instance of the form.
  if (/^\/(?:order|catalog\/[^/]+)\/?$/.test(pathname)) return null
  return <FacadeInquiry {...contacts} />
}

export function FacadeInquiry({ title, email, phone, phoneLink }: InquiryContacts & { title?: string }) {
  if (!email && !phone) return null

  function prepareEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email) return
    const fields = new FormData(event.currentTarget)
    const name = String(fields.get('name') ?? '').trim()
    const contact = String(fields.get('contact') ?? '').trim()
    const message = String(fields.get('message') ?? '').trim()
    const subject = title ? 'Расчёт: ' + title : 'Запрос расчёта фасадов'
    const body = [
      'Здравствуйте! Хочу уточнить условия заказа.',
      title && 'Модель: ' + title,
      name && 'Имя: ' + name,
      'Контакт для ответа: ' + contact,
      message && '\n' + message,
    ].filter(Boolean).join('\n')

    window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
  }

  return (
    <section className="facade-inquiry" aria-labelledby="facade-inquiry-title">
      <div className="shell facade-inquiry-inner">
        <div className="facade-inquiry-copy">
          <h2 id="facade-inquiry-title">Обсудим вашу кухню</h2>
          <p>Расскажите, какие фасады вам нужны. По размерам или чертежу рассчитаем стоимость.</p>
          {phone && <a className="facade-inquiry-phone" href={phoneLink}>{phone}</a>}
        </div>
        {email && <form className="facade-inquiry-form" onSubmit={prepareEmail}>
          {title && <p className="facade-inquiry-model">Модель: <strong>{title}</strong></p>}
          <div className="facade-inquiry-fields">
            <label>Имя<input name="name" autoComplete="name" maxLength={100} /></label>
            <label>Телефон или почта<input name="contact" autoComplete="on" maxLength={150} required /></label>
          </div>
          <label>Что нужно изготовить?<textarea name="message" rows={3} maxLength={1200} /></label>
          <div className="facade-inquiry-submit">
            <button type="submit">Подготовить письмо <span aria-hidden="true">↗</span></button>
            <p>Откроется почтовое приложение.<br /><a href={'mailto:' + email}>{email}</a></p>
          </div>
        </form>}
      </div>
    </section>
  )
}
