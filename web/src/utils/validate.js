// Проверка полей формы заявки. Та же логика продублирована на сервере (server/src/validate.js).

export const COUNTRIES = {
  BY: { label: 'BY', placeholder: '+375 (29) 123-45-67' },
  RU: { label: 'RU', placeholder: '+7 (912) 345-67-89' },
  OTHER: { label: 'Др.', placeholder: '+48 123 456 789' },
}

/**
 * Приводит номер к E.164 (+XXXXXXXX) или возвращает null, если номер невалиден.
 * BY: +375XXXXXXXXX, 375…, 80XXXXXXXXX (внутренний формат) или 9 цифр без кода.
 * RU: +7XXXXXXXXXX, 7… или 8XXXXXXXXXX.
 * OTHER: 7–15 цифр (предел E.164).
 */
export function normalizePhone(value, country = 'BY') {
  const d = String(value ?? '').replace(/\D/g, '')
  switch (country) {
    case 'BY':
      if (/^375\d{9}$/.test(d)) return '+' + d
      if (/^80\d{9}$/.test(d)) return '+375' + d.slice(2)
      if (/^\d{9}$/.test(d)) return '+375' + d
      return null
    case 'RU':
      if (/^[78]\d{10}$/.test(d)) return '+7' + d.slice(1)
      return null
    default:
      return /^\d{7,15}$/.test(d) ? '+' + d : null
  }
}

export function validatePhone(value, country = 'BY') {
  return normalizePhone(value, country) !== null
}

/**
 * Форматирует ввод «на лету» для BY/RU. Для других стран оставляет только + и цифры.
 * Возвращает строку для поля ввода.
 */
export function formatPhone(value, country = 'BY') {
  let d = String(value ?? '').replace(/\D/g, '')
  if (country === 'BY') {
    if (d.startsWith('375')) d = d.slice(3)
    else if (d.startsWith('80')) d = d.slice(2)
    d = d.slice(0, 9)
    return group('+375', d, [2, 3, 2, 2])
  }
  if (country === 'RU') {
    if (d.startsWith('7') || d.startsWith('8')) d = d.slice(1)
    d = d.slice(0, 10)
    return group('+7', d, [3, 3, 2, 2])
  }
  return d ? '+' + d.slice(0, 15) : ''
}

function group(prefix, digits, sizes) {
  if (!digits) return ''
  const parts = []
  let i = 0
  for (const size of sizes) {
    if (i >= digits.length) break
    parts.push(digits.slice(i, i + size))
    i += size
  }
  let out = `${prefix} (${parts[0]}`
  if (parts.length > 1 || parts[0].length === sizes[0]) out += ')'
  if (parts[1]) out += ' ' + parts[1]
  if (parts[2]) out += '-' + parts[2]
  if (parts[3]) out += '-' + parts[3]
  return out
}

export function validateEmail(email) {
  if (!email || typeof email !== 'string' || email.length > 254) return false
  return /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(email.trim())
}

export function validateName(name) {
  const n = String(name ?? '').trim()
  return n.length >= 2 && n.length <= 100
}
