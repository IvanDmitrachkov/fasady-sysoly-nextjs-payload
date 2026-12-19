import config from '@/payload.config'
import { getPayload } from 'payload'
import { cache } from 'react'

export const readSiteSettings = cache(async () => {
  const payload = await getPayload({ config })
  const settings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: false, depth: 0 })
  const phone = settings.phone?.trim() ?? ''
  const digits = phone.replace(/\D/g, '')
  const dialNumber = /^8\d{10}$/.test(digits) ? '+7' + digits.slice(1) : phone.startsWith('+') ? '+' + digits : digits
  return {
    ...settings,
    phone,
    phoneLink: dialNumber ? 'tel:' + dialNumber : undefined,
    mapLink: settings.address ? 'https://yandex.ru/maps/?text=' + encodeURIComponent(settings.address) : undefined,
  }
})

export const readHomepage = cache(async () => {
  const payload = await getPayload({ config })
  return payload.findGlobal({ slug: 'homepage', overrideAccess: false, draft: false, depth: 2 })
})

export const readOrderPage = cache(async () => {
  const payload = await getPayload({ config })
  return payload.findGlobal({ slug: 'order-page', overrideAccess: false, depth: 0 })
})
