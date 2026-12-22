export function isPhoneNumber(value: string) {
  return /^\+?[0-9 ()-]+$/.test(value) && /\d/.test(value)
}

export function phoneHref(value: string) {
  const phone = value.trim()
  const digits = phone.replace(/\D/g, '')
  if (!digits) return undefined

  const dialNumber = /^8\d{10}$/.test(digits) ? '+7' + digits.slice(1) : phone.startsWith('+') ? '+' + digits : digits
  return 'tel:' + dialNumber
}

export function additionalContactHref(type: string, value: string) {
  const contact = value.trim()
  if (type === 'phone') return isPhoneNumber(contact) ? phoneHref(contact) : undefined
  if (!/^https?:\/\//i.test(contact)) return undefined

  const url = URL.parse(contact)
  return url?.href
}
